// camera.js - decides which part of the level is on screen.

import { CONFIG } from './config.js';
import { lerp } from './physics.js';

const { width: SCREEN_W, height: SCREEN_H } = CONFIG.screen;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export class Camera {
  constructor(level) {
    this.level = level;
    this.x = this.prevX = 0; // Top-left corner of the view, in level pixels.
    this.y = this.prevY = 0;
    this.focusY = 0; // The height the camera is currently interested in.
  }

  update(dt, player) {
    this.prevX = this.x;
    this.prevY = this.y;

    const goal = this.goalFor(player);
    // This formula closes the same share of the gap per second whatever dt is.
    this.x = lerp(this.x, goal.x, 1 - Math.exp(-CONFIG.camera.followX * dt));
    this.y = lerp(this.y, goal.y, 1 - Math.exp(-CONFIG.camera.followY * dt));

    // Never let a long fall or a big jump carry the player out of view.
    const { marginTop, marginBottom } = CONFIG.camera;
    const highest = player.y + player.height - SCREEN_H + marginBottom;
    const lowest = player.y - marginTop;
    this.y = clamp(this.y, highest, lowest);
    this.keepInsideLevel();
  }

  /** Jump straight to the player, for example after a respawn. */
  snapTo(player) {
    this.focusY = player.y;
    const goal = this.goalFor(player);
    this.x = goal.x;
    this.y = goal.y;
    this.keepInsideLevel();
    this.prevX = this.x;
    this.prevY = this.y;
  }

  goalFor(player) {
    // Only follow height while standing, so ordinary hops do not bob the view.
    if (player.grounded) this.focusY = player.y;
    const x = player.x + player.width / 2 + player.facing * CONFIG.camera.lookAhead;
    return {
      x: clamp(x - SCREEN_W / 2, 0, this.level.width - SCREEN_W),
      y: clamp(this.focusY - SCREEN_H * 0.6, 0, this.level.height - SCREEN_H),
    };
  }

  keepInsideLevel() {
    this.x = clamp(this.x, 0, this.level.width - SCREEN_W);
    this.y = clamp(this.y, 0, this.level.height - SCREEN_H);
  }

  /** The whole-pixel view position to draw with. */
  view(blend) {
    return {
      x: Math.round(lerp(this.prevX, this.x, blend)),
      y: Math.round(lerp(this.prevY, this.y, blend)),
    };
  }
}
