import { TILE_SIZE, SCALE, CANVAS_W, CANVAS_H } from "../physics/constants";

export interface LevelDescriptor {
  name: string;
  underground: boolean;
  tiles: number[][];
  cols: number;
  rows: number;
  startX: number;
  startY: number;
  finishTileX: number;
  scrolling: boolean;
}

export function getTile(level: LevelDescriptor, col: number, row: number): number {
  if (col < 0 || col >= level.cols || row < 0) return 1; // solid boundary
  if (row >= level.rows) return 1;
  return level.tiles[row][col] ?? 0;
}

export function isSolid(level: LevelDescriptor, col: number, row: number): boolean {
  return getTile(level, col, row) !== 0;
}

export function computeCamera(playerX: number, levelCols: number): number {
  const levelPixelW = levelCols * TILE_SIZE;
  const half = CANVAS_W / 2;
  let cam = playerX - half + 20 * SCALE;
  if (cam < 0) cam = 0;
  if (cam > levelPixelW - CANVAS_W) cam = levelPixelW - CANVAS_W;
  return cam;
}
