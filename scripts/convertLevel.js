#!/usr/bin/env node
// Converts original Mario level JS files into typed tile arrays for Christmas Dash.
// Run: node scripts/convertLevel.js

// Tile type constants
const T = {
  EMPTY: 0,
  GROUND: 1,
  WALL: 2,
  BRICK: 3,
  QBLOCK: 4,
  PIPE_L: 5,   // left side of vertical pipe
  PIPE_R: 6,   // right side of vertical pipe
  PIPE_H: 7,   // horizontal/L-shaped pipe tile
  FLAGPOLE: 8,
};

const COLS = 215;
const ROWS = 15;

function makeMockLevel(tiles, meta) {
  return {
    putFloor(start, end) {
      for (let i = start; i < end; i++) {
        tiles[13 * COLS + i] = T.GROUND;
        tiles[14 * COLS + i] = T.GROUND;
      }
    },
    putWall(x, y, height) {
      for (let i = y - height; i < y; i++) {
        if (i >= 0 && i < ROWS && x >= 0 && x < COLS)
          tiles[i * COLS + x] = T.WALL;
      }
    },
    putPipe(x, y, height) {
      for (let i = y - height; i < y; i++) {
        if (i >= 0 && i < ROWS) {
          if (x >= 0 && x < COLS) tiles[i * COLS + x] = T.PIPE_L;
          if (x + 1 < COLS) tiles[i * COLS + x + 1] = T.PIPE_R;
        }
      }
    },
    putLeftPipe(x, y) {
      for (let dy = 0; dy <= 1; dy++)
        for (let dx = 0; dx <= 2; dx++)
          if (y + dy < ROWS && x + dx < COLS)
            tiles[(y + dy) * COLS + (x + dx)] = T.PIPE_H;
    },
    putRealPipe(x, y, length, direction) {
      // Sealed pipe — just mark it as a pipe tile so collision works
      if (direction === "DOWN" || direction === "UP") {
        this.putPipe(x, y, length);
      } else {
        this.putLeftPipe(x, y);
      }
    },
    putRealLeftPipe(x, y, length, direction) {
      this.putLeftPipe(x, y);
    },
    putQBlock(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.QBLOCK;
    },
    putBrick(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.BRICK;
    },
    putCoin() {},      // collectibles — not needed for tile collision
    putGoomba() {},    // enemies removed
    putKoopa() {},
    putCloud() {},     // scenery — not collidable
    putBigHill() {},
    putSmallHill() {},
    putBush() {},
    putTwoBush() {},
    putThreeBush() {},
    putTwoCloud() {},
    putThreeCloud() {},
    putLadder() {},
    buildHouse(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildHouseDoorBottom(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildHouseDoorTop(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildHouseRoof(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildhouseRoofTop(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildHouseLeftWindow(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    buildHouseRightWindow(x, y) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS)
        tiles[y * COLS + x] = T.WALL;
    },
    putFlagpole(x) {
      meta.finishTileX = x;
      for (let i = 2; i <= 12; i++) {
        if (x >= 0 && x < COLS)
          tiles[i * COLS + x] = T.FLAGPOLE;
      }
    },
  };
}

function convertLevel(levelCode, name, startX, startY, scrolling) {
  const tiles = new Array(COLS * ROWS).fill(T.EMPTY);
  const meta = { finishTileX: 198, startX, startY, scrolling };

  // Build a fake Mario namespace to execute the level code
  const Mario = {};
  const mockLevel = makeMockLevel(tiles, meta);

  // Stub constructors the level code calls
  const stub = () => ({});
  Mario.Level = function(opts) {
    meta.startX = opts.playerPos[0];
    meta.startY = opts.playerPos[1];
    meta.scrolling = opts.scrolling;
    meta.background = opts.background;
    return mockLevel;
  };
  Mario.Sprite = stub;
  Mario.Bcoin = stub;
  Mario.Mushroom = stub;
  Mario.Star = stub;
  Mario.FireFlower = stub;
  Mario.Coin = stub;
  Mario.Floor = stub;
  Mario.Prop = stub;
  Mario.Block = stub;
  Mario.Goomba = stub;
  Mario.Koopa = stub;
  Mario.Flag = stub;
  Mario.Pipe = stub;
  Mario.oneone = stub;
  Mario.oneonetunnel = stub;
  Mario.onetwo = stub;
  Mario.onetwotunnel = stub;
  Mario.onetwoCointunnel = stub;

  // Global stubs the level code expects
  const player = { pos: [0, 0], pipe() {} };
  const music = { overworld: { play() {}, pause() {}, currentTime: 0 }, underground: { play() {}, pause() {}, currentTime: 0 } };
  let level = mockLevel;
  let ground, clouds, twoClouds, threeClouds, bHills, sHills, bushes, twoBushes, threeBushes, coins, walls;

  // Execute level code in a controlled scope
  const fn = new Function(
    'Mario', 'player', 'music', 'level', 'ground', 'clouds', 'twoClouds', 'threeClouds',
    'bHills', 'sHills', 'bushes', 'twoBushes', 'threeBushes', 'coins', 'walls',
    `${levelCode}\n` +
    // Call whichever function the level defines
    `if (typeof onetwo === 'function') onetwo();
     else if (typeof oneone === 'function') oneone();
     else if (typeof oneonetunnel === 'function') oneonetunnel();
     else if (typeof onetwotunnel === 'function') onetwotunnel();`
  );

  try {
    fn(Mario, player, music, mockLevel, [], [], [], [], [], [], [], [], [], [], []);
  } catch (e) {
    // Some calls may fail due to missing stubs, but tiles array is already populated
    console.warn(`[${name}] non-fatal error during conversion:`, e.message);
  }

  return { tiles, meta, name };
}

function emitTS(result) {
  const { tiles, meta, name } = result;
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const row = tiles.slice(r * COLS, (r + 1) * COLS);
    rows.push('  [' + row.join(',') + ']');
  }

  return `// Auto-generated by scripts/convertLevel.js — do not edit
export const COLS = ${COLS};
export const ROWS = ${ROWS};
export const startX = ${meta.startX};
export const startY = ${meta.startY};
export const finishTileX = ${meta.finishTileX};
export const scrolling = ${meta.scrolling};
export const background = "${meta.background || '#7974FF'}";

// Tile type constants (re-exported for convenience)
export const T_EMPTY    = 0;
export const T_GROUND   = 1;
export const T_WALL     = 2;
export const T_BRICK    = 3;
export const T_QBLOCK   = 4;
export const T_PIPE_L   = 5;
export const T_PIPE_R   = 6;
export const T_PIPE_H   = 7;
export const T_FLAGPOLE = 8;

// tiles[row][col]
export const tiles: number[][] = [
${rows.join(',\n')}
];

export function getTile(col: number, row: number): number {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return T_GROUND;
  return tiles[row][col];
}

export function isSolid(col: number, row: number): boolean {
  const t = getTile(col, row);
  return t !== T_EMPTY;
}
`;
}

const fs = require('fs');
const path = require('path');

const levels = [
  { file: 'scripts/source/11.js',        out: 'src/level/LevelData11.ts',        name: '11' },
  { file: 'scripts/source/11tunnel.js',  out: 'src/level/LevelData11tunnel.ts',  name: '11tunnel' },
  { file: 'scripts/source/12.js',        out: 'src/level/LevelData12.ts',        name: '12' },
  { file: 'scripts/source/12tunnel.js',  out: 'src/level/LevelData12tunnel.ts',  name: '12tunnel' },
];

// Ensure output directory exists
fs.mkdirSync('src/level', { recursive: true });
fs.mkdirSync('scripts/source', { recursive: true });

let missingAny = false;
for (const lv of levels) {
  if (!fs.existsSync(lv.file)) {
    console.error(`Missing source: ${lv.file}  — place the original JS there and re-run.`);
    missingAny = true;
  }
}
if (missingAny) process.exit(1);

for (const lv of levels) {
  const src = fs.readFileSync(lv.file, 'utf8');
  const result = convertLevel(src, lv.name, 56, 192, true);
  const ts = emitTS(result);
  fs.writeFileSync(lv.out, ts, 'utf8');
  console.log(`✓ ${lv.out}  (finishTileX=${result.meta.finishTileX}, startX=${result.meta.startX})`);
}

console.log('Done.');
