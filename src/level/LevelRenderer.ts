import { LevelDescriptor, getTile } from "./Camera";
import { TILE_SIZE, CANVAS_W, CANVAS_H } from "../physics/constants";

// Tile type constants
const T_EMPTY    = 0;
const T_GROUND   = 1;
const T_WALL     = 2;
const T_BRICK    = 3;
const T_QBLOCK   = 4;
const T_PIPE_L   = 5;
const T_PIPE_R   = 6;
const T_PIPE_H   = 7;
const T_FLAGPOLE = 8;

const TS = TILE_SIZE;

// Colors per tile type for overworld vs underground
function tileColor(t: number, underground: boolean): string | null {
  switch (t) {
    case T_GROUND:   return underground ? "#4a3728" : "#c8a060";
    case T_WALL:     return underground ? "#555566" : "#a08040";
    case T_BRICK:    return underground ? "#665544" : "#c87830";
    case T_QBLOCK:   return "#ffb300";
    case T_PIPE_L:
    case T_PIPE_R:
    case T_PIPE_H:   return "#2e7d32";
    case T_FLAGPOLE: return "#aaaaaa";
    default:         return null;
  }
}

function tileAccent(t: number, underground: boolean): string | null {
  switch (t) {
    case T_GROUND: return underground ? "#3a2718" : "#a07840";
    case T_BRICK:  return underground ? "#554433" : "#a06020";
    default:       return null;
  }
}

export class LevelRenderer {
  static draw(
    ctx: CanvasRenderingContext2D,
    level: LevelDescriptor,
    cameraX: number
  ): void {
    // Sky / background
    if (level.underground) {
      ctx.fillStyle = "#000000";
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, "#0a1628");
      sky.addColorStop(0.6, "#1a3a5c");
      sky.addColorStop(1, "#0d2340");
      ctx.fillStyle = sky;
    }
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Snow on ground row (overworld only)
    if (!level.underground) {
      ctx.fillStyle = "#e0f7fa";
      ctx.fillRect(0, 13 * TS, CANVAS_W, 2 * TS);
    }

    const startCol = Math.max(0, Math.floor(cameraX / TS) - 1);
    const endCol   = Math.min(level.cols - 1, Math.floor((cameraX + CANVAS_W) / TS) + 2);

    for (let row = 0; row < level.rows; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const t = getTile(level, col, row);
        if (t === T_EMPTY) continue;

        const sx = col * TS - cameraX;
        const sy = row * TS;
        const color = tileColor(t, level.underground);
        if (!color) continue;

        ctx.fillStyle = color;
        ctx.fillRect(sx, sy, TS, TS);

        // Tile detail lines
        const accent = tileAccent(t, level.underground);
        if (accent) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 0.5, sy + 0.5, TS - 1, TS - 1);
        }

        // Q-block "?"
        if (t === T_QBLOCK) {
          ctx.fillStyle = "#fff8e1";
          ctx.font = `bold ${10 * 3}px monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("?", sx + TS / 2, sy + TS / 2);
          ctx.textAlign = "left";
        }

        // Pipe top highlight
        if (t === T_PIPE_L) {
          ctx.fillStyle = "#43a047";
          ctx.fillRect(sx, sy, TS, 4);
        }
        if (t === T_PIPE_R) {
          ctx.fillStyle = "#388e3c";
          ctx.fillRect(sx, sy, TS, 4);
        }

        // Snow cap on pipes (overworld)
        if (!level.underground && (t === T_PIPE_L || t === T_PIPE_R)) {
          const prevRow = getTile(level, col, row - 1);
          if (prevRow === T_EMPTY) {
            ctx.fillStyle = "rgba(255,255,255,0.7)";
            ctx.fillRect(sx, sy, TS, 5);
          }
        }

        // Snow cap on bricks/ground (overworld, top exposed)
        if (!level.underground && (t === T_GROUND || t === T_WALL || t === T_BRICK)) {
          const above = getTile(level, col, row - 1);
          if (above === T_EMPTY) {
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            ctx.fillRect(sx, sy, TS, 5);
          }
        }

        // Flagpole — draw decorative candy-cane stripe
        if (t === T_FLAGPOLE) {
          const stripe = Math.floor((row * 2) % 2) === 0 ? "#cc0000" : "white";
          ctx.fillStyle = stripe;
          ctx.fillRect(sx + TS / 2 - 2, sy, 5, TS);
        }
      }
    }

    // Finish flag star at top of flagpole
    LevelRenderer.drawFinishFlag(ctx, level, cameraX);
  }

  private static drawFinishFlag(
    ctx: CanvasRenderingContext2D,
    level: LevelDescriptor,
    cameraX: number
  ): void {
    const fx = level.finishTileX * TS - cameraX;
    if (fx < -TS * 2 || fx > CANVAS_W) return;

    // Gold star
    ctx.fillStyle = "#FFD700";
    ctx.font = `bold ${14 * 3}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★", fx + TS / 2, 2 * TS + TS / 2);
    ctx.textAlign = "left";

    // "FINISH" label
    ctx.font = `bold ${6 * 3}px monospace`;
    ctx.fillStyle = "#FFD700";
    ctx.textAlign = "center";
    ctx.fillText("FINISH", fx + TS / 2, 1 * TS + 6);
    ctx.textAlign = "left";
  }
}
