// enemies.js - the Dark King's army: sword soldiers, dragonfly drones, axe
// soldiers and shades. The Dark King himself has his own file, darkKing.js.
//
// Sword soldier (like a Goomba): marches back and forth, turning at walls and
//   at the edge of a drop. Land on its helmet to defeat it.
//
// Dragonfly drone (like a flying Koopa): a clockwork dragonfly that flies
//   until you land on it. The first stomp breaks its wings and it skitters
//   along the ground; a second stomp defeats it. A "hopper" bounces along the
//   ground, a "hover" drone floats up and down in place.
//
// Axe soldier: slow in heavy armour, but marches towards you when you get
//   close. It can't be stomped (you just bounce off its helmet) and it blocks
//   your path like a wall, so the only way past is two fireballs.
//
// Shade (level 2): a shadow spirit that drifts towards you straight through
//   walls. It can't be stomped. Fire burns it, ice freezes it in mid-air.
//
// Strength: every enemy has health. A normal level uses strength 1; level 2
// uses strength 2, which doubles every enemy's health. Each stomp or fireball
// takes away one point, and strong enemies show their health as small pips
// above their head.
//
// Ice: Elle's ice ball freezes an enemy for a few seconds. A frozen enemy
// can't move or hurt you, and game.js lets you stand on it like a block of ice.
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
    this.dormant = false; // Waiting to be summoned by the Dark King (see darkKing.js).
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
      ctx.fillStyle = '#1a0f06';
      ctx.fillRect(left + i * 4, y - 6, 3, 3);
      ctx.fillStyle = '#e0503a';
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

export class SwordSoldier extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 16 }, strength);
    this.reset();
  }

  move(dt, level) {
    this.walk(dt, level);
  }

  drawBody(ctx, x, y, flip) {
    const frame = Math.floor(this.time * 4) % 2 === 0 ? 'swordSoldier' : 'swordSoldierWalk';
    drawSprite(ctx, frame, x, y, flip);
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'swordSoldierDown', x, y + this.height - 4, flip);
  }
}

export class DragonflyDrone extends Enemy {
  /** style is 'hopper' (bounces along the ground) or 'hover' (floats up and down). */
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

    if (this.style === 'hover') {
      // Floats on a smooth wave around its starting height. No gravity.
      const startY = this.spawn.y - this.height;
      const wave = Math.sin((this.time / E.bobPeriod) * Math.PI * 2);
      this.y = startY + wave * E.bobHeight;
      return;
    }

    // Hopper: walks like a sword soldier, but jumps whenever it lands.
    this.walk(dt, level);
    if (this.grounded) this.vy = -E.hopSpeed;
  }

  stomp() {
    if (this.winged) {
      // First stomp: the wings break off; it drops down and skitters along.
      this.winged = false;
      this.vy = 0;
      this.grounded = false;
      return;
    }
    super.stomp();
  }

  drawBody(ctx, x, y, flip) {
    drawSprite(ctx, 'drone', x, y, flip);
    if (this.winged) {
      // Glassy wings buzz fast, sitting on the drone's back.
      const wing = Math.floor(this.time * 16) % 2 === 0 ? 'wingUp' : 'wingDown';
      drawSprite(ctx, wing, flip ? x + 4 : x, y, flip);
    }
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'droneDown', x, y + this.height - 4, flip);
  }
}

export class AxeSoldier extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 22 }, strength);
    this.baseHealth = E.axeHealth;
    this.blocksPlayer = true; // game.js pushes the player out instead of letting them pass.
    this.reset();
  }

  move(dt, level, player) {
    // Close enough to notice the player? Then turn to face them.
    const gap = (player.x + player.width / 2) - (this.x + this.width / 2);
    const seen = Math.abs(gap) < E.axeSight;
    const speed = seen ? E.axeChaseSpeed : E.axeSpeed;
    const direction = seen ? Math.sign(gap) || 1 : Math.sign(this.vx) || -1;
    this.vx = direction * speed;
    this.walk(dt, level);
  }

  /** Stomping does nothing to an axe soldier's helmet: the player just bounces off. */
  stomp() {}

  drawBody(ctx, x, y, flip) {
    const frame = Math.floor(this.time * 2) % 2 === 0 ? 'axeSoldier' : 'axeSoldierWalk';
    drawSprite(ctx, frame, x, y, flip);
  }

  drawDefeated(ctx, x, y, flip) {
    drawSprite(ctx, 'axeSoldierDown', x, y + this.height - 4, flip);
  }
}

export class Shade extends Enemy {
  constructor(point, strength) {
    super(point, { width: 12, height: 14 }, strength);
    this.reset();
  }

  reset() {
    super.reset();
    // Shades float a little above where they are placed.
    this.y = this.prevY = this.spawn.y - this.height - 8;
  }

  /** Touching a shade from any side hurts, even from above. */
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
    const tooFar = Math.abs(this.x + this.vx * dt - home) > E.shadeLeash;
    if (distance > E.shadeSight || distance < 1 || tooFar) {
      // Too far: hover on the spot.
      this.y += Math.sin(this.time * 3) * 8 * dt;
      return;
    }
    this.vx = (dx / distance) * E.shadeSpeed;
    this.x += this.vx * dt;
    this.y += (dy / distance) * E.shadeSpeed * dt;
  }

  drawBody(ctx, x, y, flip) {
    // Half see-through, with a smoky tail that waves.
    ctx.globalAlpha = 0.85;
    const frame = Math.floor(this.time * 5) % 2 === 0 ? 'shade' : 'shade2';
    drawSprite(ctx, frame, x, y, flip);
    ctx.globalAlpha = 1;
  }

  drawDefeated(ctx, x, y) {
    // Fades away upwards.
    const t = this.squishTimer / E.squishTime;
    ctx.globalAlpha = Math.max(0, t);
    drawSprite(ctx, 'shade', x, y - (1 - t) * 10);
    ctx.globalAlpha = 1;
  }
}
