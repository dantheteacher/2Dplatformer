// particles.js - little bits of dust and sparkle, just for looks.
//
// Each particle is a tiny square that flies out, falls a little, and fades.
// They never affect the game, so the tests can ignore them.

import { lerp } from './physics.js';

export class Particles {
  constructor() {
    this.list = [];
  }

  /** A burst of `count` particles at (x, y), flying out at about `speed`. */
  burst(x, y, count, color, speed = 60, gravity = 120) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.4 + Math.random() * 0.6);
      this.list.push({
        x, y, prevX: x, prevY: y,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power - speed * 0.3, // A slight upward kick
        life: 0.4 + Math.random() * 0.3,
        age: 0,
        color,
        gravity,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.prevX = p.x;
      p.prevY = p.y;
      p.age += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  clear() {
    this.list = [];
  }

  draw(ctx, view, blend) {
    for (const p of this.list) {
      ctx.globalAlpha = 1 - p.age / p.life; // Fade out with age.
      ctx.fillStyle = p.color;
      ctx.fillRect(
        Math.round(lerp(p.prevX, p.x, blend) - view.x),
        Math.round(lerp(p.prevY, p.y, blend) - view.y),
        2, 2,
      );
    }
    ctx.globalAlpha = 1;
  }
}
