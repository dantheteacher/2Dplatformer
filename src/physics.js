// physics.js - moving boxes around without letting them enter walls.
//
// A "body" is any object with x, y (top-left corner), width, height, vx, vy.
// Each step we move along x and fix any overlap, then do the same along y.
// Handling one axis at a time keeps the logic simple, and means a body can
// slide along a wall or floor instead of sticking to it.

import { CONFIG } from './config.js';

const TILE = CONFIG.tile;
const EPSILON = 0.001; // Hides tiny rounding errors in decimal numbers.

/** Move `value` towards `target` by at most `amount`, without overshooting. */
export function approach(value, target, amount) {
  return value < target
    ? Math.min(value + amount, target)
    : Math.max(value - amount, target);
}

/** Blend between two numbers: t = 0 gives a, t = 1 gives b. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** The first and last tile touched by a span of pixels. */
function tileRange(start, size) {
  return [
    Math.floor((start + EPSILON) / TILE),
    Math.floor((start + size - EPSILON) / TILE),
  ];
}

/** Move sideways. Returns true if a wall stopped the body. */
export function moveX(body, distance, level) {
  body.x += distance;
  const [left, right] = tileRange(body.x, body.width);
  const [top, bottom] = tileRange(body.y, body.height);
  const column = distance > 0 ? right : left; // Only the leading edge can hit.

  for (let row = top; row <= bottom; row++) {
    if (!level.isSolid(column, row)) continue;
    body.x = distance > 0 ? column * TILE - body.width : (column + 1) * TILE;
    return true;
  }
  return false;
}

/**
 * Move up or down. Returns what was hit:
 *   null                          nothing
 *   { type: 'ceiling' }           bumped its head
 *   { type: 'floor', platform }   landed; platform is null for normal ground
 */
export function moveY(body, distance, level, platforms = []) {
  const feetBefore = body.y + body.height;
  body.y += distance;
  const [left, right] = tileRange(body.x, body.width);
  const [top, bottom] = tileRange(body.y, body.height);

  if (distance < 0) {
    for (let column = left; column <= right; column++) {
      if (!level.isSolid(column, top)) continue;
      body.y = (top + 1) * TILE;
      return { type: 'ceiling' };
    }
  }

  if (distance > 0) {
    const floorY = bottom * TILE;
    // Ledges are solid only from above: the feet must have started above them.
    const startedAbove = feetBefore <= floorY + EPSILON;
    for (let column = left; column <= right; column++) {
      const blocked = level.isSolid(column, bottom)
        || (startedAbove && level.isLedge(column, bottom));
      if (!blocked) continue;
      body.y = floorY - body.height;
      return { type: 'floor', platform: null };
    }
  }

  return landOnPlatform(body, feetBefore, platforms);
}

/** Moving platforms, like ledges, can be jumped through from below. */
function landOnPlatform(body, feetBefore, platforms) {
  const feet = body.y + body.height;
  for (const platform of platforms) {
    const overlapsX = body.x < platform.x + platform.width
      && body.x + body.width > platform.x;
    // The platform moved this step too, so compare with the lower of its old
    // and new positions. Otherwise a rising one could pass through the feet.
    const startedAbove = feetBefore <= Math.max(platform.prevY, platform.y) + EPSILON;
    const notRisingAway = body.vy >= Math.min(platform.vy, 0);
    if (overlapsX && startedAbove && notRisingAway && feet >= platform.y - EPSILON) {
      body.y = platform.y - body.height;
      return { type: 'floor', platform };
    }
  }
  return null;
}
