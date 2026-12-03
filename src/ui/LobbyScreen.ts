import { PlayerState } from "../player/PlayerState";
import { CANVAS_W, CANVAS_H } from "../physics/constants";

export class LobbyScreen {
  static draw(
    ctx: CanvasRenderingContext2D,
    players: Map<string, PlayerState>,
    isHost: boolean,
    levelName: string
  ): void {
    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Snowflakes decoration
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    for (let i = 0; i < 40; i++) {
      const x = ((i * 173) % CANVAS_W);
      const y = ((i * 97) % CANVAS_H);
      ctx.fillRect(x, y, 3, 3);
    }

    // Title
    ctx.fillStyle = "#FFD700";
    ctx.font = `bold ${24}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("CHRISTMAS DASH", CANVAS_W / 2, 40);

    ctx.fillStyle = "#88ccff";
    ctx.font = `${14}px monospace`;
    ctx.fillText(`Next Race: ${levelName}`, CANVAS_W / 2, 80);

    // Player list
    ctx.textAlign = "left";
    ctx.font = `${12}px monospace`;
    let col = 0;
    let row = 0;
    const colW = CANVAS_W / 2 - 20;
    const rowH = 26;
    const startY = 120;
    const startX = 30;

    Array.from(players.values()).forEach((p, i) => {
      col = i % 2;
      row = Math.floor(i / 2);
      const x = startX + col * colW;
      const y = startY + row * rowH;

      ctx.fillStyle = p.color;
      ctx.fillRect(x, y, 14, 14);
      ctx.fillStyle = "white";
      ctx.fillText(p.displayName, x + 20, y);
    });

    // Spacer
    const listHeight = Math.ceil(players.size / 2) * rowH;

    if (isHost) {
      const btnY = startY + listHeight + 40;
      ctx.fillStyle = "#cc0000";
      ctx.fillRect(CANVAS_W / 2 - 100, btnY, 200, 44);
      ctx.fillStyle = "white";
      ctx.font = `bold ${16}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("PRESS ENTER TO START", CANVAS_W / 2, btnY + 14);
      ctx.font = `${11}px monospace`;
      ctx.fillStyle = "#aaa";
      ctx.fillText("(only you can start the race)", CANVAS_W / 2, btnY + 56);
    } else {
      ctx.fillStyle = "#aaa";
      ctx.font = `${14}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("Waiting for host to start...", CANVAS_W / 2, startY + listHeight + 50);
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}
