import { PlayerState } from "../player/PlayerState";
import { RaceState } from "../race/RaceState";
import { CANVAS_W, CANVAS_H } from "../physics/constants";

export class CupWinnerScreen {
  static draw(
    ctx: CanvasRenderingContext2D,
    race: RaceState,
    players: Map<string, PlayerState>
  ): void {
    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Festive background dots
    ctx.fillStyle = "rgba(255,215,0,0.15)";
    for (let i = 0; i < 80; i++) {
      const x = (i * 173 + 50) % CANVAS_W;
      const y = (i * 97 + 20) % CANVAS_H;
      ctx.fillRect(x, y, 4, 4);
    }

    ctx.fillStyle = "#FFD700";
    ctx.font = `bold ${28}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("CUP COMPLETE!", CANVAS_W / 2, 30);

    const ranked = race.getRankedPlayers();
    const lineH = 44;
    const startY = 90;

    ranked.forEach(({ id, points }, i) => {
      const p = players.get(id);
      if (!p) return;
      const y = startY + i * lineH;
      const isWinner = i === 0;

      if (isWinner) {
        ctx.fillStyle = "rgba(255,215,0,0.12)";
        ctx.fillRect(30, y - 6, CANVAS_W - 60, lineH - 4);
      }

      ctx.fillStyle = p.color;
      ctx.fillRect(34, y, 16, 16);

      const rank = isWinner ? "🏆" : `${i + 1}.`;
      ctx.fillStyle = isWinner ? "#FFD700" : "white";
      ctx.font = `bold ${isWinner ? 18 : 14}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText(`${rank} ${p.displayName}`, 58, y + 2);

      ctx.textAlign = "right";
      ctx.fillStyle = "#88ff88";
      ctx.fillText(`${points} pts`, CANVAS_W - 36, y + 2);
    });

    ctx.fillStyle = "#aaa";
    ctx.font = `${11}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText("Share the room URL to play again!", CANVAS_W / 2, CANVAS_H - 30);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
