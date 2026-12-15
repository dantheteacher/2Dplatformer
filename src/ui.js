// ui.js - everything drawn on top of the world.

import { CONFIG } from './config.js';
import { drawEmber } from './sprites.js';

const { width: SCREEN_W, height: SCREEN_H } = CONFIG.screen;

function drawText(ctx, text, x, y, { color = '#f2e6cc', size = 10, align = 'left' } = {}) {
  ctx.font = `${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Instructions written into the test course. */
export function drawWorldLabels(ctx, view, labels) {
  ctx.font = '10px monospace';
  for (const label of labels) {
    const x = label.x - view.x;
    const y = label.y - view.y;
    // A dark strip behind the words keeps them readable on the textured ground.
    ctx.fillStyle = 'rgba(45, 26, 12, 0.7)';
    ctx.fillRect(x - 3, y - 2, ctx.measureText(label.text).width + 6, 13);
    drawText(ctx, label.text, x, y, { color: '#cbae82' });
  }
}

/** Hearts top left, embers in the middle, spells top right. */
export function drawHud(ctx, game) {
  for (let i = 0; i < CONFIG.player.hearts; i++) {
    drawHeart(ctx, 8 + i * 14, 8, i < game.hearts);
  }

  const total = game.level.embers.length;
  if (total > 0) {
    drawEmber(ctx, SCREEN_W / 2 - 20, 13, game.time);
    drawText(ctx, `${game.embersTaken}/${total}`, SCREEN_W / 2 - 12, 8, { color: '#ffd36b' });
  }

  // Ice ball (grown-up Elle only): a light blue icon, dim while it cools down.
  if (game.hasIce) {
    ctx.fillStyle = game.iceCooldown <= 0 ? '#bfeaff' : '#3a5a6a';
    ctx.fillRect(SCREEN_W - 112, 8, 8, 8);
    drawText(ctx, 'F', SCREEN_W - 101, 8, { color: '#cbae82' });
  }

  // Fireball: a flame icon, dim while it cools down.
  const { spells } = CONFIG;
  const fireReady = game.fireballCooldown <= 0;
  ctx.fillStyle = fireReady ? '#ff7a2f' : '#5a3a2a';
  ctx.fillRect(SCREEN_W - 84, 8, 8, 8);
  drawText(ctx, 'E', SCREEN_W - 73, 8, { color: '#cbae82' });

  // Slow motion: a meter that drains while W is held and refills otherwise.
  // Bright while in use, dim while too empty to start.
  const fill = game.slowMeter / spells.slow.meter;
  let color = '#6fa3ff';
  if (game.slowing) color = '#bcd4ff';
  else if (game.slowMeter < spells.slow.minToStart) color = '#3a4f7a';
  ctx.fillStyle = '#2d1a0c';
  ctx.fillRect(SCREEN_W - 56, 9, 36, 6);
  ctx.fillStyle = color;
  ctx.fillRect(SCREEN_W - 56, 9, Math.round(36 * fill), 6);
  drawText(ctx, 'W', SCREEN_W - 16, 8, { color: '#cbae82' });
}

/** A small pixel heart, 11 by 9. */
function drawHeart(ctx, x, y, full) {
  const SHAPE = [
    '.###...###.',
    '#####.#####',
    '###########',
    '###########',
    '.#########.',
    '..#######..',
    '...#####...',
    '....###....',
    '.....#.....',
  ];
  ctx.fillStyle = full ? '#e0503a' : '#4a3220';
  SHAPE.forEach((row, dy) => {
    [...row].forEach((cell, dx) => {
      if (cell === '#') ctx.fillRect(x + dx, y + dy, 1, 1);
    });
  });
}

export function drawBanner(ctx, text, y = 110) {
  ctx.fillStyle = 'rgba(45, 26, 12, 0.85)';
  ctx.fillRect(0, y, SCREEN_W, 30);
  drawText(ctx, text, SCREEN_W / 2, y + 9, { align: 'center', color: '#cbae82' });
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(45, 26, 12, 0.85)';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  const middle = { align: 'center' };
  drawText(ctx, 'PAUSED', SCREEN_W / 2, 80, { ...middle, size: 20 });
  const lines = [
    'Move: left / right arrows    Jump: Space or Up',
    'Fireball: E    Slow time: hold W    Ice ball: F',
    'Double jump: press jump again in the air',
    'Esc: resume    R: restart from checkpoint    Enter: menu',
    'M: music on / off',
  ];
  if (CONFIG.devShortcuts) lines.push('Dev: 1-9 sections, K the Dark King, 0 debug, B level 2 (menu)');
  lines.forEach((line, i) => drawText(ctx, line, SCREEN_W / 2, 110 + i * 15, middle));
}

/** The Dark King's health, across the bottom of the screen during the fight. */
export function drawBossBar(ctx, boss) {
  const width = 200;
  const x = (SCREEN_W - width) / 2;
  const y = SCREEN_H - 18;
  drawText(ctx, 'THE DARK KING', SCREEN_W / 2, y - 12, { align: 'center', color: '#e070ff' });
  ctx.fillStyle = '#1a0f06';
  ctx.fillRect(x - 1, y - 1, width + 2, 8);
  ctx.fillStyle = '#3a1f44';
  ctx.fillRect(x, y, width, 6);
  ctx.fillStyle = boss.angry ? '#e0503a' : '#b050e8';
  ctx.fillRect(x, y, Math.round(width * Math.max(0, boss.health) / boss.maxHealth), 6);
}

/** Live numbers, handy for tuning. Toggle with the 0 key. */
export function drawDebug(ctx, game) {
  const { player } = game;
  const lines = [
    `fps      ${(1 / game.frameTime).toFixed(0)}`,
    `hearts   ${game.hearts}  time x${game.timeScale}`,
    `speed x  ${player.vx.toFixed(0)}`,
    `speed y  ${player.vy.toFixed(0)}`,
    `grounded ${player.grounded}`,
    `coyote   ${Math.max(0, player.coyoteTimer).toFixed(2)}`,
    `buffer   ${Math.max(0, player.bufferTimer).toFixed(2)}`,
  ];
  ctx.fillStyle = 'rgba(45, 26, 12, 0.8)';
  ctx.fillRect(4, 22, 124, lines.length * 12 + 6);
  lines.forEach((line, i) => drawText(ctx, line, 8, 26 + i * 12));
}
