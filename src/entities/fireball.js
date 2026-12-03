// fireball.js - Pim's fire spell: a small flame that flies straight ahead.
//
// It burns out when it hits a wall, hits an enemy, or after a short time.

import { CONFIG } from '../config.js';
import { lerp } from '../physics.js';
import { drawSprite } from '../sprites.js';

const F = CONFIG.spells.fireball;
const TILE = CONFIG.tile;

export class Fireball {
  /** `x, y` is the centre of the flame; `direction` is 1 (right) or -1 (left). */
  constructor(x, y, direction) {
    this.width = 6;
    this.height = 6;
    this.x = this.prevX = x - this.width / 2;
    this.y = this.prevY = y - this.height / 2;
    this.vx = direction * F.speed;
    this.timeLeft = F.lifetime;
    this.alive = true;
  }

  update(dt, level) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.vx * dt;
    this.timeLeft -= dt;

    // Check the tile under the flame's leading edge.
    const front = this.vx > 0 ? this.x + this.width : this.x;
    const column = Math.floor(front / TILE);
    const row = Math.floor((this.y + this.height / 2) / TILE);
    if (this.timeLeft <= 0 || level.isSolid(column, row)) this.alive = false;
  }

  draw(ctx, view, blend) {
    const x = Math.round(lerp(this.prevX, this.x, blend)) - view.x;
    const y = Math.round(this.y) - view.y;
    // Flickers between two pictures, and leaves a short trail of sparks.
    const frame = Math.floor(this.timeLeft * 12) % 2 === 0 ? 'fireball' : 'fireball2';
    ctx.fillStyle = 'rgba(255, 122, 47, 0.5)';
    ctx.fillRect(x - Math.sign(this.vx) * 5 + 2, y + 2, 2, 2);
    ctx.fillStyle = 'rgba(255, 211, 107, 0.3)';
    ctx.fillRect(x - Math.sign(this.vx) * 9 + 2, y + 3, 1, 1);
    drawSprite(ctx, frame, x, y, this.vx < 0);
  }
}
