// All values ported from reruns/mario (gh-pages branch), scaled ×3 for canvas
// and doubled for 30fps (original runs at 60fps).
// Original tile = 16px, we use 48px. Original speeds are per-60fps-frame.

export const TILE_SIZE = 48;        // 16 × 3
export const SCALE = 3;
export const CANVAS_W = 762;        // 256 × 3
export const CANVAS_H = 720;        // 240 × 3

// Physics — per 30fps tick (original values × 2 × 3)
export const GRAVITY       = 1.5;   // 0.25/frame@60fps × 2 × 3
export const JUMP_FORCE    = 36;    // vel[1]=-6 @60fps × 2 × 3
export const JUMP_HOLD_MIN = 48;    // jumping=20@60fps×2×3 — frames of held jump boost
export const JUMP_HOLD_DEC = 2;     // jump counter decrements 1/frame → 2/tick at 30fps

export const WALK_SPEED    = 4.5;   // maxSpeed=1.5 × 3
export const RUN_SPEED     = 7.5;   // maxSpeed=2.5 × 3
export const WALK_ACCEL    = 0.42;  // moveAcc=0.07 × 2 × 3
export const DECEL_STEP    = 0.6;   // 0.1 per @60fps × 2 × 3  (noWalk deceleration)

export const MAX_FALL_SPEED = 45;   // cap added (original uncapped)

// Player hitbox — 16×16 small, 16×32 big; we use big-mario size ×3
export const PLAYER_W = 48;         // 16 × 3
export const PLAYER_H = 96;         // 32 × 3

// Camera
export const CAMERA_LEAD = 240;     // 80 tiles@16px × 3: scroll when player > vX+80
