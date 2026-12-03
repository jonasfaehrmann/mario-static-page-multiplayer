import { CANVAS_W, CANVAS_H } from "../physics/constants";

const TICKS_PER_SECOND = 30;

export class CountdownOverlay {
  static draw(ctx: CanvasRenderingContext2D, ticksLeft: number): void {
    const seconds = Math.ceil(ticksLeft / TICKS_PER_SECOND);
    const label = seconds > 0 ? String(seconds) : "GO!";
    const alpha = Math.min(1, ticksLeft / (TICKS_PER_SECOND * 0.5));

    ctx.save();
    ctx.globalAlpha = alpha;

    const size = seconds > 0 ? 120 : 80;
    ctx.font = `bold ${size}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillText(label, CANVAS_W / 2 + 4, CANVAS_H / 2 + 4);

    ctx.fillStyle = seconds === 1 ? "#ff4444" : seconds === 2 ? "#ffaa00" : seconds === 3 ? "#44ff44" : "#FFD700";
    ctx.fillText(label, CANVAS_W / 2, CANVAS_H / 2);

    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
