import { PlayerState } from "../player/PlayerState";
import { RaceState } from "../race/RaceState";
import { CANVAS_W, CANVAS_H } from "../physics/constants";

interface Snowflake {
  x: number; y: number; speed: number; r: number; opacity: number;
}

const flakes: Snowflake[] = Array.from({ length: 60 }, () => ({
  x: Math.random() * CANVAS_W,
  y: Math.random() * CANVAS_H,
  speed: 0.5 + Math.random() * 1.5,
  r: 1 + Math.random() * 2,
  opacity: 0.3 + Math.random() * 0.5,
}));

export class HUD {
  static update(): void {
    for (const f of flakes) {
      f.y += f.speed;
      f.x += Math.sin(f.y * 0.02) * 0.5;
      if (f.y > CANVAS_H) { f.y = -4; f.x = Math.random() * CANVAS_W; }
    }
  }

  static drawSnowflakes(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const f of flakes) {
      ctx.globalAlpha = f.opacity;
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  static drawRacePositions(
    ctx: CanvasRenderingContext2D,
    race: RaceState,
    players: Map<string, PlayerState>,
    myId: string
  ): void {
    // Sort live players by X descending for position strip
    const sorted = Array.from(players.values())
      .sort((a, b) => b.x - a.x);

    const stripX = CANVAS_W - 140;
    const stripY = 10;
    const lineH = 18;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(stripX - 6, stripY - 4, 136, sorted.length * lineH + 10);

    ctx.font = `bold ${11}px monospace`;
    ctx.textBaseline = "top";

    sorted.forEach((p, i) => {
      const isMe = p.id === myId;
      ctx.fillStyle = isMe ? "#FFD700" : p.color;
      const pos = i + 1;
      const label = `${pos}. ${p.displayName.split(" ")[1]}`;
      ctx.fillText(label, stripX, stripY + i * lineH);
    });

    ctx.textBaseline = "alphabetic";
  }

  static drawLevelBanner(
    ctx: CanvasRenderingContext2D,
    levelName: string,
    raceNum: number
  ): void {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(6, 6, 180, 24);
    ctx.fillStyle = "#FFD700";
    ctx.font = `bold ${11}px monospace`;
    ctx.textBaseline = "top";
    ctx.fillText(`Race ${raceNum}/4: ${levelName}`, 10, 10);
    ctx.textBaseline = "alphabetic";
  }
}
