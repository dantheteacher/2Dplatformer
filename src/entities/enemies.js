// enemies.js - skeletons, flying pigs and zombies.
//
// Skeleton (like a Goomba): walks back and forth, turning at walls and at the
//   edge of a drop. Land on its head to defeat it. Touch it any other way and
//   you are sent back to your checkpoint.
//
// Flying pig (like a flying Koopa): flies until you land on it. The first stomp
//   knocks its wings off and it becomes a walking pig; a second stomp defeats it.
//   A "hopper" bounces along the ground, a "bobber" floats up and down in place.
//
// Zombie: slow, but shuffles towards you when you get close. It can't be
//   stomped (you just bounce off its head) and it blocks your path like a
//   wall, so the only way past is to burn it with two fireballs.
//
// A fireball defeats a skeleton or a pig in one hit.
//
// Every enemy remembers where it started, so reset() can put the world back
// the way it was when the player returns to a checkpoint.

import { CONFIG } from '../config.js';
import { lerp, moveX, moveY } from '../physics.js';
import { drawSprite } from '../sprites.js';

const E = CONFIG.enemies;
const TILE = CONFIG.tile;

class Enemy {
  /** `point` is the middle of the feet, as with the player. */
  constructor(point, size) {
    this.spawn = point;
    this.width = size.width;
    this.height = size.height;
    this.reset();
  }

  reset() {
    this.x = this.prevX = this.spawn.x - this.width / 2;
    this.y = this.prevY = this.spawn.y - this.height;
    this.vx = -E.walkSpeed; // Start by walking towards the player.
    this.vy = 0;
    this.grounded = false;
    this.alive = true; // False once defeated.
    this.squishTimer = 0; // Counts down while the squashed body is shown.
    this.time = 0;
  }

  /** Can it still touch the player? */
  get active() {
    return this.alive;
  }

  /** Should it still be drawn? */
  get visible() {
    return this.alive || this.squishTimer > 0;
  }

  update(dt, level, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.time += dt;
    if (!this.alive) {
      this.squishTimer -= dt;
      return;
    }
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

  /** The player landed on top. Subclasses decide what that does. */
  stomp() {
    this.defeat();
  }

  /** Hit by a fireball. Most enemies go down in one hit. */
  burn() {
    this.defeat();
  }

  defeat() {
    this.alive = false;
    this.squishTimer = E.squishTime;
  }

  drawPosition(view, blend) {
    return {
      x: Math.round(lerp(this.prevX, this.x, blend)) - view.x,
      y: Math.round(lerp(this.prevY, this.y, blend)) - view.y,
    };
  }
}

export class Skeleton extends Enemy {
  constructor(point) {
    super(point, { width: 12, height: 16 });
  }

  move(dt, level) {
    this.walk(dt, level);
  }

  draw(ctx, view, blend) {
    const { x, y } = this.drawPosition(view, blend);
    const flip = this.vx < 0;
    if (!this.alive) return drawSprite(ctx, 'bones', x, y + this.height - 4, flip);
    const frame = Math.floor(this.time * 4) % 2 === 0 ? 'skeleton' : 'skeletonWalk';
    drawSprite(ctx, frame, x, y, flip);
  }
}

export class FlyingPig extends Enemy {
  /** style is 'hopper' (bounces along the ground) or 'bobber' (floats up and down). */
  constructor(point, style) {
    super(point, { width: 14, height: 12 });
    this.style = style;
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

  draw(ctx, view, blend) {
    const { x, y } = this.drawPosition(view, blend);
    const flip = this.vx < 0;
    if (!this.alive) return drawSprite(ctx, 'pigDown', x, y + this.height - 4, flip);
    drawSprite(ctx, 'pig', x, y, flip);
    if (this.winged) {
      // Wings flap a few times a second, sitting on the pig's back.
      const wing = Math.floor(this.time * 8) % 2 === 0 ? 'wingUp' : 'wingDown';
      drawSprite(ctx, wing, flip ? x + 6 : x, y - 3, flip);
    }
  }
}

export class Zombie extends Enemy {
  constructor(point) {
    super(point, { width: 12, height: 22 });
    this.blocksPlayer = true; // game.js pushes the player out instead of letting them pass.
  }

  reset() {
    super.reset();
    this.health = E.zombieHealth;
    this.flashTimer = 0; // Flashes white for a moment after a fireball hit.
  }

  move(dt, level, player) {
    this.flashTimer -= dt;
    // Close enough to notice the player? Then turn to face them.
    const gap = (player.x + player.width / 2) - (this.x + this.width / 2);
    const speed = Math.abs(gap) < E.zombieSight ? E.zombieChaseSpeed : E.zombieSpeed;
    const direction = Math.abs(gap) < E.zombieSight ? Math.sign(gap) || 1 : Math.sign(this.vx) || -1;
    this.vx = direction * speed;
    this.walk(dt, level);
  }

  /** Stomping does nothing to a zombie: the player just bounces off. */
  stomp() {}

  burn() {
    this.health--;
    this.flashTimer = 0.15;
    if (this.health <= 0) this.defeat();
  }

  draw(ctx, view, blend) {
    const { x, y } = this.drawPosition(view, blend);
    const flip = this.vx < 0;
    if (!this.alive) return drawSprite(ctx, 'zombieDown', x, y + this.height - 4, flip);
    const frame = Math.floor(this.time * 2) % 2 === 0 ? 'zombie' : 'zombieWalk';
    drawSprite(ctx, frame, x, y, flip);
    if (this.flashTimer > 0) {
      // Burned: a quick white flash over the body.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(x, y, this.width, this.height);
    }
  }
}
