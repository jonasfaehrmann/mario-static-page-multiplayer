import { PlayerState } from "./PlayerState";
import { SCALE, TILE_SIZE, PLAYER_W, PLAYER_H } from "../physics/constants";

const S = SCALE;

export class PlayerRenderer {
  static draw(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    cameraX: number
  ): void {
    const sx = Math.round(p.x - cameraX);
    const sy = Math.round(p.y);

    if (sx < -PLAYER_W - 10 || sx > ctx.canvas.width + 10) return;

    ctx.save();
    ctx.translate(sx, sy);
    if (p.facingLeft) {
      ctx.translate(PLAYER_W, 0);
      ctx.scale(-1, 1);
    }

    // Legs (animated)
    const legSwing = p.isRunning ? Math.sin(p.animTimer * 0.35) * 4 * S : 0;
    ctx.fillStyle = "#1a1a3e";
    ctx.fillRect(2 * S, 20 * S, 5 * S, 7 * S + legSwing);
    ctx.fillRect(9 * S, 20 * S, 5 * S, 7 * S - legSwing);

    // Red shoes
    ctx.fillStyle = "#cc3300";
    ctx.fillRect(1 * S, 26 * S + legSwing, 7 * S, 2 * S);
    ctx.fillRect(8 * S, 26 * S - legSwing, 7 * S, 2 * S);

    // Body (player color)
    ctx.fillStyle = p.color;
    ctx.fillRect(1 * S, 8 * S, 14 * S, 13 * S);

    // White belt
    ctx.fillStyle = "white";
    ctx.fillRect(1 * S, 19 * S, 14 * S, 2 * S);

    // Arms
    ctx.fillStyle = p.color;
    const armSwing = p.isRunning ? Math.sin(p.animTimer * 0.35) * 3 * S : 0;
    ctx.fillRect(-2 * S, 9 * S + armSwing, 3 * S, 8 * S);
    ctx.fillRect(15 * S, 9 * S - armSwing, 3 * S, 8 * S);

    // Hands
    ctx.fillStyle = "#FDBCB4";
    ctx.fillRect(-2 * S, 16 * S + armSwing, 3 * S, 3 * S);
    ctx.fillRect(15 * S, 16 * S - armSwing, 3 * S, 3 * S);

    // Head
    ctx.fillStyle = "#FDBCB4";
    ctx.beginPath();
    ctx.arc(8 * S, 4 * S, 5 * S, 0, Math.PI * 2);
    ctx.fill();

    // Santa hat (red triangle)
    ctx.fillStyle = "#cc0000";
    ctx.beginPath();
    ctx.moveTo(2 * S, 1 * S);
    ctx.lineTo(14 * S, 1 * S);
    ctx.lineTo(9 * S, -6 * S);
    ctx.closePath();
    ctx.fill();

    // Hat white brim
    ctx.fillStyle = "white";
    ctx.fillRect(1 * S, 0 * S, 14 * S, 2 * S);

    // Hat white pompom
    ctx.beginPath();
    ctx.arc(9 * S, -6 * S, 2 * S, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(5 * S, 3 * S, 2 * S, 2 * S);
    ctx.fillRect(9 * S, 3 * S, 2 * S, 2 * S);

    ctx.restore();

    // Name tag (not flipped)
    PlayerRenderer.drawNametag(ctx, p, sx, sy);

    // Position badge if finished
    if (p.finishPosition >= 0) {
      PlayerRenderer.drawBadge(ctx, p, sx, sy);
    }
  }

  private static drawNametag(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    sx: number,
    sy: number
  ): void {
    const label = p.displayName;
    const fontSize = 10;
    ctx.font = `bold ${fontSize * S}px monospace`;
    const tw = ctx.measureText(label).width;
    const pad = 3 * S;
    const bw = tw + pad * 2;
    const bh = (fontSize + 4) * S;
    const bx = sx + PLAYER_W / 2 - bw / 2;
    const by = sy - 18 * S;

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(bx, by, bw, bh, 3 * S);
    } else {
      ctx.rect(bx, by, bw, bh);
    }
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.textBaseline = "top";
    ctx.fillText(label, bx + pad, by + 2 * S);
  }

  private static drawBadge(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    sx: number,
    sy: number
  ): void {
    const pos = p.finishPosition + 1;
    const ordinals = ["1st 🥇", "2nd 🥈", "3rd 🥉"];
    const label = p.isDNF ? "DNF" : (ordinals[pos - 1] ?? `${pos}th`);
    const color = p.isDNF ? "#888" : pos === 1 ? "#FFD700" : pos === 2 ? "#C0C0C0" : pos === 3 ? "#CD7F32" : "#aaa";
    ctx.font = `bold ${9 * S}px sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = "bottom";
    ctx.textAlign = "center";
    ctx.fillText(label, sx + PLAYER_W / 2, sy - 20 * S);
    ctx.textAlign = "left";
  }
}
