// enemies.js - skeletons, flying pigs, zombies, wraiths and the Lich.
//
// Skeleton (like a Goomba): walks back and forth, turning at walls and at the
//   edge of a drop. Land on its head to defeat it.
//
// Flying pig (like a flying Koopa): flies until you land on it. The first stomp
//   knocks its wings off and it becomes a walking pig; a second stomp defeats it.
//   A "hopper" bounces along the ground, a "bobber" floats up and down in place.
//
// Zombie: slow, but shuffles towards you when you get close. It can't be
//   stomped (you just bounce off its head) and it blocks your path like a
//   wall, so the only way past is to burn it with two fireballs.
//
// Wraith (bonus level): a ghost that drifts towards you straight through
//   walls. It can't be stomped. Fire burns it, ice freezes it in mid-air.
//
// The Lich (bonus level boss) has its own file, lich.js.
//
// Strength: every enemy has health. A normal level uses strength 1; the bonus
// level uses strength 2, which doubles every enemy's health. Each stomp or
// fireball takes away one point, and strong enemies show their health as
// small pips above their head.
//
// Ice: the ice blast freezes an enemy for a few seconds. A frozen enemy can't
// move or hurt you, and game.js lets you stand on it like a block of ice.
//
// Every enemy remembers where it started, so reset() can put the world back
// the way it was when the player returns to a checkpoint.

import { CONFIG } from '../config.js';
import { lerp, moveX, moveY } from '../physics.js';
import { drawSprite } from '../sprites.js';

const E = CONFIG.enemies;
const TILE = CONFIG.tile;

export class Enemy {
  /** `point` is the middle of the feet, as with the player. */
  constructor(point, size, strength = 1) {
    this.spawn = point;
    this.width = size.width;
    this.height = size.height;
    this.strength = strength;
    this.baseHealth = 1; // Subclasses change this. Multiplied by strength.
    this.freezable = true;
    this.dormant = false; // Waiting to be summoned by the Lich (see lich.js).
    this.startsDormant = false;
  }

  reset() {
    this.x = this.prevX = this.spawn.x - this.width / 2;
    this.y = this.prevY = this.spawn.y - this.height;
    this.vx = -E.walkSpeed; // Start by walking towards the player.
    this.vy = 0;
    this.grounded = false;
    this.alive = true; // False once defeated.
    this.health = this.maxHealth;
    this.squishTimer = 0; // Counts down while the squashed body is shown.
    this.flashTimer = 0; // Flashes white for a moment after being hit.
    this.frozenTimer = 0; // Above 0 while frozen in ice.
    this.dormant = this.startsDormant;
    this.time = 0;
  }

  get maxHealth() {
    return this.baseHealth * this.strength;
  }

  /** Can it still touch the player? */
  get active() {
    return this.alive && !this.dormant;
  }

  /** Should it still be drawn? */
  get visible() {
    return !this.dormant && (this.alive || this.squishTimer > 0);
  }

  get frozen() {
    return this.frozenTimer > 0;
  }

  /** Can the player land on it to hurt it? */
  get stompable() {
    return true;
  }

  update(dt, level, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this.dormant) return;
    if (!this.alive) {
      this.squishTimer -= dt;
      return;
    }
    this.flashTimer -= dt;
    if (this.frozen) {
      // Stuck in the ice: no moving, and its animation stops too.
      this.frozenTimer -= dt;
      return;
    }
    this.time += dt;
    this.move(dt, level, player);
    // Fell into a pit: gone for good (until the next reset).
    if (this.y > level.height + 40) this.alive = false;
  }

  /** Walk, turning round at walls and before walking off a drop. */
  walk(dt, level) {
    if (this.grounded && this.edgeAhead(level)) this.vx = -this.vx;
    if (moveX(this, this.vx * dt, level)) this.vx = -this.vx;
    this.fall(dt, level);
  }

  fall(dt, level) {
    this.vy = Math.min(this.vy + E.gravity * dt, E.maxFallSpeed);
    const hit = moveY(this, this.vy * dt, level);
    if (hit) this.vy = 0;
    this.grounded = hit?.type === 'floor';
  }

  /** True if the next step forward would be over empty space. */
  edgeAhead(level) {
    const footX = this.vx > 0 ? this.x + this.width + 1 : this.x - 1;
    const column = Math.floor(footX / TILE);
    const rowBelow = Math.floor((this.y + this.height + 1) / TILE);
    return !level.isSolid(column, rowBelow) && !level.isLedge(column, rowBelow);
  }

  /** Lose health. At zero it is defeated. */
  damage(amount = 1) {
    this.health -= amount;
    this.flashTimer = 0.15;
    if (this.health <= 0) this.defeat();
  }

  /** The player landed on top. Subclasses can change what that does. */
  stomp() {
    this.damage(1);
  }

  /** Hit by a fireball. Fire also melts any ice. */
  burn() {
    this.frozenTimer = 0;
    this.damage(1);
  }

  /** Hit by an ice blast. */
  freeze() {
    if (this.freezable) this.frozenTimer = CONFIG.spells.ice.freezeTime;
  }

  defeat() {
    this.alive = false;
    this.frozenTimer = 0;
    this.squishTimer = E.squishTime;
  }

  drawPosition(view, blend) {
    return {
      x: Math.round(lerp(this.prevX, this.x, blend)) - view.x,
      y: Math.round(lerp(this.prevY, this.y, blend)) - view.y,
    };
  }

  /** Shared by every enemy: the body, then a hit flash, ice and health pips. */
  draw(ctx, view, blend) {
    const { x, y } = this.drawPosition(view, blend);
    const flip = this.vx < 0;
    if (!this.alive) return this.drawDefeated(ctx, x, y, flip);
    this.drawBody(ctx, x, y, flip);
    if (this.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(x, y, this.width, this.height);
    }
    if (this.frozen) drawIceBlock(ctx, x, y, this.width, this.height, this.frozenTimer);
    if (this.strength > 1) this.drawHealthPips(ctx, x, y);
  }

  /** One small red pip per point of health, above the head. */
  drawHealthPips(ctx, x, y) {
    const left = Math.round(x + this.width / 2 - this.health * 2);
    for (let i = 0; i < this.health; i++) {
      ctx.fillStyle = '#1a1626';
      ctx.fillRect(left + i * 4, y - 6, 3, 3);
      ctx.fillStyle = '#e05a7a';
      ctx.fillRect(left + i * 4, y - 6, 2, 2);
    }
  }
}

/** A see-through block of ice around a frozen enemy. It blinks before melting. */
export function drawIceBlock(ctx, x, y, width, height, timeLeft) {
  if (timeLeft < 0.8 && Math.floor(timeLeft * 10) % 2 === 0) return;
  ctx.fillStyle = 'rgba(170, 225, 255, 0.5)';
  ctx.fillRect(x - 2, y - 2, width + 4, height + 3);
  ctx.fillStyle = 'rgba(235, 250, 255, 0.85)';
  ctx.fillRect(x - 2, y - 2, width + 4, 2); // Flat top: you can stand here.
  ctx.fillRect(x, y + 2, 1, Math.max(2, height - 8)); // Shine
  ctx.fillRect(x + 2, y + 2, 1, 3);
  ctx.fillStyle = 'rgba(80, 150, 210, 0.8)';
  ctx.fillRect(x - 2, y + height, width + 4, 1);
}

export class Skeleton extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 16 }, strength);
    this.reset();
  }

  move(dt, level) {
    this.walk(dt, level);
  }

  drawBody(ctx, x, y, flip) {
    const frame = Math.floor(this.time * 4) % 2 === 0 ? 'skeleton' : 'skeletonWalk';
    drawSprite(ctx, frame, x, y, flip);
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'bones', x, y + this.height - 4, flip);
  }
}

export class FlyingPig extends Enemy {
  /** style is 'hopper' (bounces along the ground) or 'bobber' (floats up and down). */
  constructor(point, style, strength) {
    super(point, { width: 14, height: 12 }, strength);
    this.style = style;
    this.reset();
  }

  reset() {
    super.reset();
    this.winged = true;
  }

  move(dt, level) {
    if (!this.winged) return this.walk(dt, level);

    if (this.style === 'bobber') {
      // Floats on a smooth wave around its starting height. No gravity.
      const startY = this.spawn.y - this.height;
      const wave = Math.sin((this.time / E.bobPeriod) * Math.PI * 2);
      this.y = startY + wave * E.bobHeight;
      return;
    }

    // Hopper: walks like a skeleton, but jumps whenever it lands.
    this.walk(dt, level);
    if (this.grounded) this.vy = -E.hopSpeed;
  }

  stomp() {
    if (this.winged) {
      // First stomp: lose the wings, drop down and start walking.
      this.winged = false;
      this.vy = 0;
      this.grounded = false;
      return;
    }
    super.stomp();
  }

  drawBody(ctx, x, y, flip) {
    drawSprite(ctx, 'pig', x, y, flip);
    if (this.winged) {
      // Wings flap a few times a second, sitting on the pig's back.
      const wing = Math.floor(this.time * 8) % 2 === 0 ? 'wingUp' : 'wingDown';
      drawSprite(ctx, wing, flip ? x + 6 : x, y - 3, flip);
    }
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'pigDown', x, y + this.height - 4, flip);
  }
}

export class Zombie extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 22 }, strength);
    this.baseHealth = E.zombieHealth;
    this.blocksPlayer = true; // game.js pushes the player out instead of letting them pass.
    this.reset();
  }

  move(dt, level, player) {
    // Close enough to notice the player? Then turn to face them.
    const gap = (player.x + player.width / 2) - (this.x + this.width / 2);
    const speed = Math.abs(gap) < E.zombieSight ? E.zombieChaseSpeed : E.zombieSpeed;
    const direction = Math.abs(gap) < E.zombieSight ? Math.sign(gap) || 1 : Math.sign(this.vx) || -1;
    this.vx = direction * speed;
    this.walk(dt, level);
  }

  /** Stomping does nothing to a zombie: the player just bounces off. */
  stomp() {}

  drawBody(ctx, x, y, flip) {
    const frame = Math.floor(this.time * 2) % 2 === 0 ? 'zombie' : 'zombieWalk';
    drawSprite(ctx, frame, x, y, flip);
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'zombieDown', x, y + this.height - 4, flip);
  }
}

export class Wraith extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 14 }, strength);
    this.reset();
  }

  reset() {
    super.reset();
    // Wraiths float a little above where they are placed.
    this.y = this.prevY = this.spawn.y - this.height - 8;
  }

  /** Touching a wraith from any side hurts, even from above. */
  get stompable() {
    return false;
  }

  /** Drift towards the player once they are close, ignoring walls. */
  move(dt, level, player) {
    const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
    const dy = (player.y + player.height / 2) - (this.y + this.height / 2);
    const distance = Math.hypot(dx, dy);
    // It won't wander far from home, so it can't follow you through the level.
    const home = this.spawn.x - this.width / 2;
    const tooFar = Math.abs(this.x + this.vx * dt - home) > E.wraithLeash;
    if (distance > E.wraithSight || distance < 1 || tooFar) {
      // Too far: hover on the spot.
      this.y += Math.sin(this.time * 3) * 8 * dt;
      return;
    }
    this.vx = (dx / distance) * E.wraithSpeed;
    this.x += this.vx * dt;
    this.y += (dy / distance) * E.wraithSpeed * dt;
  }

  drawBody(ctx, x, y, flip) {
    // Half see-through, with a tail that waves.
    ctx.globalAlpha = 0.8;
    const frame = Math.floor(this.time * 5) % 2 === 0 ? 'wraith' : 'wraith2';
    drawSprite(ctx, frame, x, y, flip);
    ctx.globalAlpha = 1;
  }

  drawDefeated(ctx, x, y) {
    // Fades away upwards.
    const t = this.squishTimer / E.squishTime;
    ctx.globalAlpha = Math.max(0, t);
    drawSprite(ctx, 'wraith', x, y - (1 - t) * 10);
    ctx.globalAlpha = 1;
  }
}
