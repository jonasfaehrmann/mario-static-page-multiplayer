import { PlayerState } from "../player/PlayerState";
import { LevelDescriptor } from "../level/Camera";
import { TILE_SIZE, PLAYER_W, PLAYER_H } from "../physics/constants";

const T_FLAGPOLE = 8;

export function checkFinishLine(p: PlayerState, level: LevelDescriptor): boolean {
  if (p.finished) return false;

  const px = p.x;
  const py = p.y;
  const flagX = level.finishTileX * TILE_SIZE;

  // AABB: player right edge past flag tile left edge, and player in vertical range
  return px + PLAYER_W >= flagX && px < flagX + TILE_SIZE * 2;
}
