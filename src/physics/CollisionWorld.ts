// Ported from reruns/mario (gh-pages): Floor.isCollideWith + Entity.collideWall
// Tile-based AABB collision. Each tile is TILE_SIZE × TILE_SIZE.

import { TILE_SIZE, PLAYER_W, PLAYER_H } from "./constants";

export interface LevelTiles {
  getTile(col: number, row: number): number;
  cols: number;
  rows: number;
}

export class CollisionWorld {
  private data: LevelTiles;

  constructor(data: LevelTiles) {
    this.data = data;
  }

  isSolid(col: number, row: number): boolean {
    const t = this.data.getTile(col, row);
    return t !== 0; // all non-empty tiles are solid (pipes are sealed)
  }

  // Resolve player AABB after one tick of movement.
  // Mirrors mario source: Y first, then X.
  resolve(
    x: number, y: number,
    velX: number, velY: number
  ): { x: number; y: number; velX: number; velY: number; onGround: boolean } {
    let onGround = false;

    // --- Y axis ---
    const tileX0 = Math.floor(x / TILE_SIZE);
    const tileX1 = Math.floor((x + PLAYER_W - 1) / TILE_SIZE);

    if (velY > 0) {
      const botRow = Math.floor((y + PLAYER_H + velY) / TILE_SIZE);
      const prevBotRow = Math.floor((y + PLAYER_H - 1) / TILE_SIZE);
      if (botRow !== prevBotRow) {
        for (let tx = tileX0; tx <= tileX1; tx++) {
          if (this.isSolid(tx, botRow)) {
            y = botRow * TILE_SIZE - PLAYER_H;
            velY = 0;
            onGround = true;
            break;
          }
        }
      }
    } else if (velY < 0) {
      const topRow = Math.floor((y + velY) / TILE_SIZE);
      const prevTopRow = Math.floor(y / TILE_SIZE);
      if (topRow !== prevTopRow) {
        for (let tx = tileX0; tx <= tileX1; tx++) {
          if (this.isSolid(tx, topRow)) {
            y = (topRow + 1) * TILE_SIZE;
            velY = 0;
            break;
          }
        }
      }
    }
    y += velY;

    // --- X axis ---
    const tileY0 = Math.floor(y / TILE_SIZE);
    const tileY1 = Math.floor((y + PLAYER_H - 1) / TILE_SIZE);

    if (velX > 0) {
      const rightCol = Math.floor((x + PLAYER_W + velX) / TILE_SIZE);
      const prevRightCol = Math.floor((x + PLAYER_W - 1) / TILE_SIZE);
      if (rightCol !== prevRightCol) {
        for (let ty = tileY0; ty <= tileY1; ty++) {
          if (this.isSolid(rightCol, ty)) {
            x = rightCol * TILE_SIZE - PLAYER_W;
            velX = 0;
            break;
          }
        }
      }
    } else if (velX < 0) {
      const leftCol = Math.floor((x + velX) / TILE_SIZE);
      const prevLeftCol = Math.floor(x / TILE_SIZE);
      if (leftCol !== prevLeftCol) {
        for (let ty = tileY0; ty <= tileY1; ty++) {
          if (this.isSolid(leftCol, ty)) {
            x = (leftCol + 1) * TILE_SIZE;
            velX = 0;
            break;
          }
        }
      }
    }
    x += velX;

    return { x, y, velX, velY, onGround };
  }
}
