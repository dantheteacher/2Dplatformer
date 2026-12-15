// platform.js - a platform that glides back and forth between two points.

import { lerp } from '../physics.js';

export class MovingPlatform {
  /** `from` and `to` are top-left corners. `period` is seconds per round trip. */
  constructor({ from, to, width, period }) {
    this.from = from;
    this.to = to;
    this.width = width;
    this.height = 8;
    this.period = period;
    this.time = 0;
    this.x = this.prevX = from.x;
    this.y = this.prevY = from.y;
    this.vx = 0;
    this.vy = 0;
  }

  /**
   * `dt` is world time, which is shorter while time is slowed. `realDt` is
   * used for the speed, so a player stepping off keeps the right momentum.
   */
  update(dt, realDt = dt) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.time += dt;

    // Cosine makes a smooth 0 -> 1 -> 0 wave, so it eases in and out at the ends.
    const progress = (1 - Math.cos((this.time / this.period) * Math.PI * 2)) / 2;
    this.x = lerp(this.from.x, this.to.x, progress);
    this.y = lerp(this.from.y, this.to.y, progress);
    this.vx = (this.x - this.prevX) / realDt;
    this.vy = (this.y - this.prevY) / realDt;
  }

  draw(ctx, view, blend) {
    const x = Math.round(lerp(this.prevX, this.x, blend)) - view.x;
    const y = Math.round(lerp(this.prevY, this.y, blend)) - view.y;
    // A floating sandstone slab with glowing runes.
    ctx.fillStyle = '#9a6c3c';
    ctx.fillRect(x, y, this.width, this.height);
    ctx.fillStyle = '#cbae82';
    ctx.fillRect(x, y, this.width, 2);
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(x, y + this.height - 2, this.width, 2);
    ctx.fillStyle = '#8fe8df';
    for (let rx = 6; rx < this.width - 4; rx += 12) {
      ctx.fillRect(x + rx, y + 3, 3, 1);
      ctx.fillRect(x + rx + 1, y + 4, 1, 2);
    }
  }
}
