import * as netplayjs from "netplayjs";
import { PlayerState } from "./player/PlayerState";
import { PlayerRenderer } from "./player/PlayerRenderer";
import { PlayerPhysics } from "./physics/PlayerPhysics";
import { CollisionWorld, LevelTiles } from "./physics/CollisionWorld";
import { RaceState, RacePhase } from "./race/RaceState";
import { checkFinishLine } from "./race/FinishLine";
import { LevelRenderer } from "./level/LevelRenderer";
import { computeCamera, LevelDescriptor } from "./level/Camera";
import { LEVELS } from "./level/levels";
import { LobbyScreen } from "./ui/LobbyScreen";
import { CountdownOverlay } from "./ui/CountdownOverlay";
import { HUD } from "./ui/HUD";
import { RaceResultsScreen } from "./ui/RaceResultsScreen";
import { CupWinnerScreen } from "./ui/CupWinnerScreen";
import { CANVAS_W, CANVAS_H, TILE_SIZE } from "./physics/constants";

const COUNTDOWN_TICKS = 120; // 4 seconds at 30fps
const RESULTS_TICKS   = 150; // 5 seconds

export class ChristmasRaceGame extends netplayjs.Game {
  static timestep = 1000 / 30;
  static canvasSize = { width: CANVAS_W, height: CANVAS_H };
  static numPlayers = { min: 1, max: 50 };
  static deterministic = false;

  players: Map<string, PlayerState>;
  race: RaceState;
  collisionWorld: CollisionWorld;
  currentLevel: LevelDescriptor;
  myPlayerId: string = "";

  constructor(canvas: HTMLCanvasElement, netPlayers: netplayjs.NetplayPlayer[]) {
    super();
    this.currentLevel = LEVELS[0];
    this.collisionWorld = new CollisionWorld(this.makeLevelTiles(LEVELS[0]));
    this.players = new Map();

    for (const np of netPlayers) {
      const id = String(np.getID());
      const p = new PlayerState(id, netPlayers.indexOf(np));
      const [sx, sy] = PlayerPhysics.spawnPosition(
        netPlayers.indexOf(np),
        this.currentLevel.startX,
        this.currentLevel.startY
      );
      p.x = sx;
      p.y = sy - 1; // start just above ground
      this.players.set(id, p);
      if ((np as any).isLocalPlayer?.()) this.myPlayerId = id;
    }

    this.race = new RaceState(Array.from(this.players.keys()));
  }

  private makeLevelTiles(level: LevelDescriptor): LevelTiles {
    return {
      cols: level.cols,
      rows: level.rows,
      getTile: (col, row) => {
        if (col < 0 || col >= level.cols || row < 0 || row >= level.rows) return 1;
        return level.tiles[row][col] ?? 0;
      },
    };
  }

  private resetForLevel(levelIndex: number): void {
    this.currentLevel = LEVELS[levelIndex];
    this.collisionWorld = new CollisionWorld(this.makeLevelTiles(this.currentLevel));
    for (const [, p] of this.players) {
      const [sx, sy] = PlayerPhysics.spawnPosition(
        p.playerIndex,
        this.currentLevel.startX,
        this.currentLevel.startY
      );
      p.x = sx;
      p.y = sy - 1;
      p.velX = 0;
      p.velY = 0;
      p.onGround = false;
      p.facingLeft = false;
      p.animFrame = 0;
      p.animTimer = 0;
      p.finished = false;
      p.finishTick = -1;
      p.finishPosition = -1;
      p.isDNF = false;
    }
    // Keep cumulativePoints but reset per-race finish state
    const newRace = new RaceState(Array.from(this.players.keys()));
    newRace.phase = RacePhase.LOBBY;
    newRace.levelIndex = levelIndex;
    for (const [id, pts] of Object.entries(this.race.cumulativePoints)) {
      newRace.cumulativePoints[id] = pts;
    }
    this.race = newRace;
  }

  tick(inputMap: Map<netplayjs.NetplayPlayer, netplayjs.DefaultInput>): void {
    this.race.tickCount++;

    if (this.race.phase === RacePhase.LOBBY) {
      // Check if any player (the host) pressed Enter to start
      for (const [np, input] of inputMap) {
        // Host is the first player (index 0) in netplayjs
        if (np.getID() === 0 && (input as any).keysPressed?.["Enter"]) {
          this.race.phase = RacePhase.COUNTDOWN;
          this.race.countdownEndTick = this.race.tickCount + COUNTDOWN_TICKS;
          break;
        }
      }
      return;
    }

    if (this.race.phase === RacePhase.COUNTDOWN) {
      if (this.race.tickCount >= this.race.countdownEndTick) {
        this.race.phase = RacePhase.RACING;
      }
      return;
    }

    if (this.race.phase === RacePhase.RESULTS) {
      if (this.race.tickCount >= this.race.resultsEndTick) {
        const nextIndex = this.race.levelIndex + 1;
        if (nextIndex >= LEVELS.length) {
          this.race.phase = RacePhase.CUP_END;
        } else {
          this.resetForLevel(nextIndex);
          this.race.phase = RacePhase.LOBBY;
        }
      }
      return;
    }

    if (this.race.phase === RacePhase.CUP_END) return;

    // RACING
    for (const [np, input] of inputMap) {
      const id = String(np.getID());
      const p = this.players.get(id);
      if (!p || p.finished) continue;

      const left  = (input as any).keysHeld?.["ArrowLeft"] ?? false;
      const right = (input as any).keysHeld?.["ArrowRight"] ?? false;
      const jump  = ((input as any).keysHeld?.["z"] || (input as any).keysHeld?.["ArrowUp"]) ?? false;
      const run   = (input as any).keysHeld?.["x"] ?? false;

      PlayerPhysics.applyInput(p, left, right, jump, run);
      PlayerPhysics.applyGravity(p);
      PlayerPhysics.applyVelocity(p, this.collisionWorld);

      if (checkFinishLine(p, this.currentLevel)) {
        p.finished = true;
        p.finishTick = this.race.tickCount;
        p.finishPosition = this.race.recordFinish(id, this.race.tickCount);

        if (this.race.isRaceOver()) {
          // Award DNF to remaining players
          for (const [pid, pp] of this.players) {
            if (!pp.finished) {
              pp.isDNF = true;
              pp.finished = true;
              pp.finishPosition = this.race.finishOrder.length;
              this.race.awardDNF(pid);
            }
          }
          this.race.phase = RacePhase.RESULTS;
          this.race.resultsEndTick = this.race.tickCount + RESULTS_TICKS;
        }
      }
    }
  }

  draw(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext("2d")!;
    HUD.update();

    if (this.race.phase === RacePhase.LOBBY) {
      const myPlayer = this.players.get(this.myPlayerId);
      const isHost = myPlayer?.playerIndex === 0;
      LobbyScreen.draw(ctx, this.players, isHost, this.currentLevel.name);
      return;
    }

    if (this.race.phase === RacePhase.CUP_END) {
      CupWinnerScreen.draw(ctx, this.race, this.players);
      HUD.drawSnowflakes(ctx);
      return;
    }

    if (this.race.phase === RacePhase.RESULTS) {
      RaceResultsScreen.draw(ctx, this.race, this.players);
      HUD.drawSnowflakes(ctx);
      return;
    }

    // Follow my own racer; fallback to first player
    const myP = this.players.get(this.myPlayerId) ?? this.players.values().next().value!;
    const cameraX = computeCamera(myP.x, this.currentLevel.cols);

    // Level
    LevelRenderer.draw(ctx, this.currentLevel, cameraX);

    // Snowflakes (underground gets fewer)
    HUD.drawSnowflakes(ctx);

    // Players sorted by Y (painter's algorithm)
    const sorted = Array.from(this.players.values()).sort((a, b) => a.y - b.y);
    for (const p of sorted) {
      PlayerRenderer.draw(ctx, p, cameraX);
    }

    // HUD overlays
    HUD.drawRacePositions(ctx, this.race, this.players, this.myPlayerId);
    HUD.drawLevelBanner(ctx, this.currentLevel.name, this.race.levelIndex + 1);

    // Countdown overlay
    if (this.race.phase === RacePhase.COUNTDOWN) {
      const ticksLeft = this.race.countdownEndTick - this.race.tickCount;
      CountdownOverlay.draw(ctx, ticksLeft);
    }
  }

  serialize(): netplayjs.JsonValue {
    const playersObj: Record<string, object> = {};
    for (const [id, p] of this.players) {
      playersObj[id] = p.serialize();
    }
    return {
      race: this.race.serialize() as netplayjs.JsonValue,
      players: playersObj as netplayjs.JsonValue,
      levelIndex: this.race.levelIndex,
    };
  }

  deserialize(value: netplayjs.JsonValue): void {
    const v = value as Record<string, unknown>;
    const levelIndex = v.levelIndex as number;

    if (this.race.levelIndex !== levelIndex) {
      this.currentLevel = LEVELS[levelIndex];
      this.collisionWorld = new CollisionWorld(this.makeLevelTiles(this.currentLevel));
    }

    this.race.deserialize(v.race as Record<string, unknown>);

    const playersData = v.players as Record<string, Record<string, unknown>>;
    for (const [id, data] of Object.entries(playersData)) {
      this.players.get(id)?.deserialize(data);
    }
  }
}
