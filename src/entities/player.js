// player.js - the hero, Elle: running, jumping and riding platforms.
//
// In the tutorial she is young Elle, still a girl, who knows only a little
// magic. In levels 1 and 2 she is grown up: taller, and she can jump once
// more in mid-air (a double jump). Everything else is shared.

import { CONFIG } from '../config.js';
import { approach, lerp, moveX, moveY } from '../physics.js';
import { drawSprite } from '../sprites.js';

const P = CONFIG.player;
const ELLE = CONFIG.elle;

// The pictures for each version of the hero.
const FRAMES = {
  youngElle: { stand: 'youngStand', walk: 'youngWalk', jump: 'youngJump', cheer: 'youngCheer', wave: 'youngWave' },
  elle: { stand: 'elleStand', walk: 'elleWalk', jump: 'elleJump', cheer: 'elleCheer', wave: 'elleStand' },
};

export class Player {
  /** `hero` is 'youngElle' (the tutorial) or 'elle' (levels 1 and 2). */
  constructor(hero = 'youngElle') {
    this.hero = hero;
    const grownUp = hero === 'elle';
    this.width = grownUp ? ELLE.width : P.width;
    this.height = grownUp ? ELLE.height : P.height;
    this.airJumps = grownUp ? 1 : 0; // Extra jumps allowed in mid-air.
    this.placeAt({ x: 0, y: 0 });
  }

  /** Stand still at a point. The point marks the middle of the feet. */
  placeAt(point) {
    this.x = this.prevX = point.x - this.width / 2;
    this.y = this.prevY = point.y - this.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.grounded = true;
    this.platform = null; // The moving platform underfoot, if any.
    this.jumping = false; // True while rising from a jump.
    this.coyoteTimer = 0;
    this.bufferTimer = 0;
    this.celebrating = false;
    this.cheerTime = 0;
    this.airJumpsLeft = this.airJumps;
  }

  /** Reached the goal: stand at the door and celebrate. Keys no longer move Elle. */
  startCelebrating(door) {
    this.x = door.x - this.width / 2;
    this.vx = 0;
    this.facing = 1;
    this.celebrating = true;
    this.cheerTime = 0;
  }

  /** Little excited hops on the spot, forever. */
  celebrate(dt, level) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.cheerTime += dt;
    if (this.grounded) this.vy = -P.cheerHop;
    this.applyGravity(dt);
    const hit = moveY(this, this.vy * dt, level);
    if (hit) this.vy = 0;
    this.grounded = hit?.type === 'floor';
  }

  update(dt, input, level, platforms) {
    this.prevX = this.x;
    this.prevY = this.y;

    this.rideCurrentPlatform(level);
    this.updateTimers(dt, input);
    this.run(dt, input);
    this.jump(input);
    this.applyGravity(dt);
    this.move(dt, level, platforms);
  }

  /** Move along with whatever we are standing on. */
  rideCurrentPlatform(level) {
    if (!this.platform) return;
    moveX(this, this.platform.x - this.platform.prevX, level);
    moveY(this, this.platform.y - this.platform.prevY, level);
  }

  updateTimers(dt, input) {
    // Coyote time: refilled while on the ground, runs out in the air.
    this.coyoteTimer = this.grounded ? P.coyoteTime : this.coyoteTimer - dt;
    // Jump buffer: refilled by a key press, so an early press is remembered.
    this.bufferTimer = input.pressed('jump') ? P.jumpBuffer : this.bufferTimer - dt;
  }

  run(dt, input) {
    const direction = Number(input.held('right')) - Number(input.held('left'));

    if (direction === 0) {
      const friction = this.grounded ? P.groundFriction : P.airFriction;
      this.vx = approach(this.vx, 0, friction * dt);
      return;
    }

    this.facing = direction;
    const turning = this.vx * direction < 0;
    let accel = P.airAccel;
    if (this.grounded) accel = turning ? P.turnAccel : P.groundAccel;
    this.vx = approach(this.vx, direction * P.maxSpeed, accel * dt);
  }

  jump(input) {
    if (this.bufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -(P.jumpSpeed + Math.abs(this.vx) * P.runJumpBonus);
      if (this.platform) this.vy += Math.min(this.platform.vy, 0); // Lift boost.
      this.leaveGround();
      this.jumping = true;
      this.jumped = true; // game.js turns this into a sound, then clears it.
      this.bufferTimer = 0;
      this.coyoteTimer = 0;
    } else if (input.pressed('jump') && this.coyoteTimer <= 0 && this.airJumpsLeft > 0) {
      // Double jump: a fresh press in mid-air, once per trip off the ground.
      this.vy = -ELLE.doubleJumpSpeed;
      this.airJumpsLeft--;
      this.jumping = true;
      this.doubleJumped = true; // game.js turns this into a sound and sparkles.
      this.bufferTimer = 0;
    }

    // Variable height: letting go early cuts the rise short.
    if (this.jumping && !input.held('jump')) {
      this.vy = Math.max(this.vy, -P.jumpCutSpeed);
      this.jumping = false;
    }
    if (this.vy >= 0) this.jumping = false;
  }

  /**
   * Bounce off an enemy's head. Holding jump bounces higher, and letting go
   * mid-air cuts it short, just like a normal jump.
   */
  bounceOff(enemy, holdingJump) {
    this.y = enemy.y - this.height;
    this.vy = -(holdingJump ? P.stompBounceHigh : P.stompBounce);
    this.jumping = holdingJump;
    this.leaveGround();
    this.coyoteTimer = 0;
    this.airJumpsLeft = this.airJumps; // A bounce gives the double jump back.
  }

  applyGravity(dt) {
    const gravity = this.vy < 0 ? P.riseGravity : P.fallGravity;
    this.vy = Math.min(this.vy + gravity * dt, P.maxFallSpeed);
  }

  move(dt, level, platforms) {
    if (moveX(this, this.vx * dt, level)) this.vx = 0;

    const fallSpeed = this.vy;
    const wasInAir = !this.grounded;
    const hit = moveY(this, this.vy * dt, level, platforms);
    if (hit) this.vy = 0;

    if (hit?.type === 'floor') {
      // A real landing (not just walking along), for the dust puff.
      if (wasInAir && fallSpeed > 150) this.landed = true;
      this.standOn(hit.platform);
    } else this.leaveGround();
  }

  // On a moving platform, vx is measured relative to the platform. These two
  // methods convert it, so stepping on or off never changes our true speed.

  standOn(platform) {
    if (platform !== this.platform) {
      this.vx += (this.platform?.vx ?? 0) - (platform?.vx ?? 0);
    }
    this.platform = platform;
    this.grounded = true;
    this.airJumpsLeft = this.airJumps;
  }

  leaveGround() {
    this.vx += this.platform?.vx ?? 0;
    this.platform = null;
    this.grounded = false;
  }

  draw(ctx, view, blend) {
    const x = Math.round(lerp(this.prevX, this.x, blend)) - view.x;
    const y = Math.round(lerp(this.prevY, this.y, blend)) - view.y;
    // Pick a picture: in the air, walking (swap legs every 8 pixels), or standing.
    const frames = FRAMES[this.hero];
    let frame = frames.stand;
    if (this.celebrating) {
      // Swap between hands up and hands out a few times a second.
      frame = Math.floor(this.cheerTime * 6) % 2 === 0 ? frames.cheer : frames.wave;
    } else if (!this.grounded) frame = frames.jump;
    else if (Math.abs(this.vx) > 10 && Math.floor(this.x / 8) % 2 === 0) frame = frames.walk;
    // Grown-up Elle's pictures are 12 pixels wide, one more than her body on each side.
    const offset = this.hero === 'elle' ? -1 : 0;
    drawSprite(ctx, frame, x + offset, y, this.facing < 0);
  }
}
