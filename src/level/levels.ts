import { LevelDescriptor } from "./Camera";
import * as L11 from "./LevelData11";
import * as L11t from "./LevelData11tunnel";
import * as L12 from "./LevelData12";
import * as L12t from "./LevelData12tunnel";

function fromModule(m: typeof L11, name: string, underground: boolean): LevelDescriptor {
  return {
    name,
    underground,
    tiles: m.tiles,
    cols: m.COLS,
    rows: m.ROWS,
    startX: m.startX,
    startY: m.startY,
    finishTileX: m.finishTileX,
    scrolling: m.scrolling,
  };
}

export const LEVELS: LevelDescriptor[] = [
  fromModule(L11,  "1-1 Overworld",   false),
  fromModule(L11t, "1-1 Underground", true),
  fromModule(L12,  "1-2 Overworld",   false),
  fromModule(L12t, "1-2 Underground", true),
];
