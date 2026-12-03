import { nameFromId } from "../names/nameGenerator";

export class PlayerState {
  readonly id: string;
  readonly playerIndex: number;
  readonly displayName: string;

  // Physics
  x: number = 0;
  y: number = 0;
  velX: number = 0;
  velY: number = 0;
  onGround: boolean = false;
  facingLeft: boolean = false;
  jumpPressed: boolean = false;

  // Animation
  animFrame: number = 0;
  animTimer: number = 0;
  isRunning: boolean = false;
  isJumping: boolean = false;

  // Race
  finished: boolean = false;
  finishTick: number = -1;
  finishPosition: number = -1; // 0-based, -1 = not yet finished / DNF
  isDNF: boolean = false;

  constructor(id: string, playerIndex: number) {
    this.id = id;
    this.playerIndex = playerIndex;
    this.displayName = nameFromId(id);
  }

  get color(): string {
    return `hsl(${(this.playerIndex * 360) / 50}, 85%, 55%)`;
  }

  serialize(): object {
    return {
      x: this.x, y: this.y,
      velX: this.velX, velY: this.velY,
      onGround: this.onGround, facingLeft: this.facingLeft,
      jumpPressed: this.jumpPressed,
      animFrame: this.animFrame, animTimer: this.animTimer,
      isRunning: this.isRunning, isJumping: this.isJumping,
      finished: this.finished, finishTick: this.finishTick,
      finishPosition: this.finishPosition, isDNF: this.isDNF,
    };
  }

  deserialize(data: Record<string, unknown>): void {
    this.x = data.x as number;
    this.y = data.y as number;
    this.velX = data.velX as number;
    this.velY = data.velY as number;
    this.onGround = data.onGround as boolean;
    this.facingLeft = data.facingLeft as boolean;
    this.jumpPressed = data.jumpPressed as boolean;
    this.animFrame = data.animFrame as number;
    this.animTimer = data.animTimer as number;
    this.isRunning = data.isRunning as boolean;
    this.isJumping = data.isJumping as boolean;
    this.finished = data.finished as boolean;
    this.finishTick = data.finishTick as number;
    this.finishPosition = data.finishPosition as number;
    this.isDNF = data.isDNF as boolean;
  }
}
