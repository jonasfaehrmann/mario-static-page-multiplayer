import {
  GRAVITY, MAX_SPEED_X, RUN_SPEED_X, ACCEL, FRICTION,
  JUMP_FORCE, MAX_FALL_SPEED, TILE_SIZE
} from "./constants";
import { CollisionWorld } from "./CollisionWorld";
import { PlayerState } from "../player/PlayerState";

export class PlayerPhysics {
  static applyInput(
    p: PlayerState,
    left: boolean, right: boolean, jump: boolean, run: boolean
  ): void {
    const maxSpeed = run ? RUN_SPEED_X : MAX_SPEED_X;

    if (left) {
      p.velX = Math.max(p.velX - ACCEL, -maxSpeed);
      p.facingLeft = true;
    } else if (right) {
      p.velX = Math.min(p.velX + ACCEL, maxSpeed);
      p.facingLeft = false;
    } else {
      p.velX *= FRICTION;
      if (Math.abs(p.velX) < 0.5) p.velX = 0;
    }

    if (jump && p.onGround) {
      p.velY = -JUMP_FORCE;
      p.onGround = false;
      p.jumpPressed = true;
    }
    if (!jump) p.jumpPressed = false;

    // Variable jump height: cut vertical momentum when jump released early
    if (!jump && p.velY < -JUMP_FORCE * 0.4) {
      p.velY = -JUMP_FORCE * 0.4;
    }
  }

  static applyGravity(p: PlayerState): void {
    if (!p.onGround) {
      p.velY += GRAVITY;
      if (p.velY > MAX_FALL_SPEED) p.velY = MAX_FALL_SPEED;
    }
  }

  static applyVelocity(p: PlayerState, world: CollisionWorld): void {
    // X
    p.x += p.velX;
    if (p.x < 0) { p.x = 0; p.velX = 0; }
    const rx = world.resolveX(p.x, p.y, p.velX);
    p.x = rx.x;
    p.velX = rx.velX;

    // Y
    p.y += p.velY;
    const ry = world.resolveY(p.x, p.y, p.velY);
    p.y = ry.y;
    p.velY = ry.velY;
    p.onGround = ry.onGround;

    // Animation
    p.isRunning = Math.abs(p.velX) > 0.5;
    p.isJumping = !p.onGround;
    if (p.isRunning) p.animTimer++;
    p.animFrame = p.isJumping ? 2 : Math.floor(p.animTimer / 6) % 4;
  }

  static spawnPosition(playerIndex: number, startX: number, startY: number): [number, number] {
    // Stagger spawn: row of 10, 2 rows max
    const col = playerIndex % 10;
    const row = Math.floor(playerIndex / 10) % 5;
    return [startX + col * (TILE_SIZE + 6), startY - row * (TILE_SIZE + 4)];
  }
}
