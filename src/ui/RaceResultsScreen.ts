import { PlayerState } from "../player/PlayerState";
import { RaceState, awardPoints } from "../race/RaceState";
import { CANVAS_W, CANVAS_H } from "../physics/constants";

export class RaceResultsScreen {
  static draw(
    ctx: CanvasRenderingContext2D,
    race: RaceState,
    players: Map<string, PlayerState>
  ): void {
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = "#FFD700";
    ctx.font = `bold ${22}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("RACE RESULTS", CANVAS_W / 2, 40);

    const medals = ["🥇", "🥈", "🥉"];
    const lineH = 36;
    const startY = 90;

    race.finishOrder.forEach((id, i) => {
      const p = players.get(id);
      if (!p) return;
      const pts = p.isDNF ? 1 : awardPoints(i);
      const y = startY + i * lineH;

      ctx.fillStyle = i < 3 ? ["#FFD700", "#C0C0C0", "#CD7F32"][i] : "white";
      ctx.font = `bold ${15}px monospace`;
      ctx.textAlign = "left";
      const prefix = p.isDNF ? "DNF" : `${i + 1}.`;
      ctx.fillText(`${prefix} ${p.displayName}`, 60, y);

      ctx.fillStyle = p.color;
      ctx.fillRect(40, y - 2, 12, 12);

      ctx.fillStyle = "#88ff88";
      ctx.textAlign = "right";
      ctx.fillText(`+${pts} pts`, CANVAS_W - 50, y);

      ctx.fillStyle = "white";
      ctx.font = `${13}px monospace`;
      ctx.textAlign = "right";
      ctx.fillText(`Total: ${race.cumulativePoints[id] ?? 0}`, CANVAS_W - 50, y + 16);
    });

    ctx.fillStyle = "#aaa";
    ctx.font = `${11}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("Next race starting soon...", CANVAS_W / 2, CANVAS_H - 30);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
