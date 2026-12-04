// player.js - the hero: running, jumping and riding platforms.
//
// Usually the hero is Pim. In the bonus level it is teacher Oda, who is taller
// and can jump once more in mid-air (a double jump). Everything else is shared.

import { CONFIG } from '../config.js';
import { approach, lerp, moveX, moveY } from '../physics.js';
import { drawSprite } from '../sprites.js';

const P = CONFIG.player;
const ODA = CONFIG.oda;

// The pictures for each hero.
const FRAMES = {
  pim: { stand: 'pimStand', walk: 'pimWalk', jump: 'pimJump', cheer: 'pimCheer', wave: 'pimWave' },
  oda: { stand: 'odaStand', walk: 'odaWalk', jump: 'odaJump', cheer: 'odaCheer', wave: 'odaStand' },
};

export class Player {
  /** `hero` is 'pim' or 'oda'. */
  constructor(hero = 'pim') {
    this.hero = hero;
    this.width = hero === 'oda' ? ODA.width : P.width;
    this.height = hero === 'oda' ? ODA.height : P.height;
    this.airJumps = hero === 'oda' ? 1 : 0; // Extra jumps allowed in mid-air.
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

  /** Reached the cabin: stand at the door and celebrate. Keys no longer move Pim. */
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
      this.vy = -ODA.doubleJumpSpeed;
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
    // Oda's pictures are 12 pixels wide, one more than her body on each side.
    const offset = this.hero === 'oda' ? -1 : 0;
    drawSprite(ctx, frame, x + offset, y, this.facing < 0);
  }
}

/**
 * Pim tagging along behind Oda in the bonus level. Just for looks: Pim copies
 * where Oda was a moment ago, so they follow her path exactly, jumps and all.
 */
export class Follower {
  constructor() {
    this.trail = []; // Oda's recent positions, oldest first.
    this.delay = 40; // How many physics steps behind Oda Pim walks.
    this.hop = 0;
  }

  clear() {
    this.trail = [];
  }

  /** Called every physics step with the hero to follow. */
  record(hero) {
    this.trail.push({
      x: hero.x + hero.width / 2,
      feet: hero.y + hero.height,
      facing: hero.facing,
      grounded: hero.grounded,
      moving: Math.abs(hero.vx) > 10,
    });
    if (this.trail.length > this.delay) this.trail.shift();
  }

  /** At the end, Pim stands beside Oda and hops for joy. */
  cheer(dt) {
    this.hop += dt;
  }

  draw(ctx, view, hero) {
    const spot = this.trail[0];
    if (!spot) return;
    let { x, feet } = spot;
    let frame = 'pimStand';
    if (hero.celebrating) {
      x = hero.x - 10;
      feet = hero.y + hero.height;
      feet -= Math.abs(Math.sin(this.hop * 7)) * 8;
      frame = Math.floor(this.hop * 6) % 2 === 0 ? 'pimCheer' : 'pimWave';
    } else if (!spot.grounded) frame = 'pimJump';
    else if (spot.moving && Math.floor(x / 8) % 2 === 0) frame = 'pimWalk';
    drawSprite(ctx, frame, Math.round(x - 5 - view.x), Math.round(feet - P.height - view.y), spot.facing < 0);
  }
}
