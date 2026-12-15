// menu.js - the title screen: pick the tutorial, level 1, or (once level 1 is
// finished) level 2. B starts level 2 even while it is locked, as a testing
// shortcut in the developer build.

import { CONFIG } from './config.js';
import { drawBackground, drawLamp } from './sprites.js';
import { isLevel2Unlocked } from './progress.js';

const { width: SCREEN_W } = CONFIG.screen;

export const MENU_CHOICES = [
  { level: 'tutorial', text: 'Tutorial: The Way Home', note: 'Young Elle finds her way home through the village' },
  { level: 'level1', text: 'Level 1: The Walled City', note: 'Cross the desert caves and mountains to the city' },
  { level: 'level2', text: 'Level 2: The Dark King', note: 'Use every power you have. End his reign.', locked: 'Reach the walled city in Level 1 to unlock' },
];

export class Menu {
  constructor(input) {
    this.input = input;
    this.selected = 0;
    this.time = 0;
    this.choice = null; // Set to a level name when the player picks one.
    this.level2Unlocked = isLevel2Unlocked();
  }

  isLocked(choice) {
    return choice.locked && !this.level2Unlocked;
  }

  update(dt) {
    this.time += dt;
    const count = MENU_CHOICES.length;
    // Up is also jump, so the jump keys move the cursor up here.
    if (this.input.pressed('jump')) this.selected = (this.selected + count - 1) % count;
    if (this.input.pressed('down')) this.selected = (this.selected + 1) % count;
    const picked = MENU_CHOICES[this.selected];
    if (this.input.pressed('confirm') && !this.isLocked(picked)) this.choice = picked.level;
    if (this.input.pressed('level2')) this.choice = 'level2'; // Testing shortcut.
    this.input.endStep();
  }

  draw(ctx) {
    drawBackground(ctx, { x: this.time * 12, y: 0 }, 'dunes', this.time);
    drawLamp(ctx, SCREEN_W / 2 - 150, 140, true);
    drawLamp(ctx, SCREEN_W / 2 + 150, 140, true);

    const center = { align: 'center' };
    // The title, with a dark shadow one pixel down so it stands out.
    text(ctx, 'ELLEMENTAL', SCREEN_W / 2 + 1, 41, { ...center, size: 24, color: '#2d1a0c' });
    text(ctx, 'ELLEMENTAL', SCREEN_W / 2, 40, { ...center, size: 24, color: '#cbae82' });
    MENU_CHOICES.forEach((choice, i) => {
      const picked = i === this.selected;
      const y = 100 + i * 34;
      const locked = this.isLocked(choice);
      const name = locked ? `${choice.text} (locked)` : choice.text;
      text(ctx, `${picked ? '> ' : ''}${name}${picked ? ' <' : ''}`, SCREEN_W / 2, y,
        { ...center, size: 12, color: picked ? '#fff4dc' : '#ba9261' });
      if (picked) {
        text(ctx, locked ? choice.locked : choice.note, SCREEN_W / 2, y + 15,
          { ...center, color: locked ? '#e07a50' : '#cbae82' });
      }
    });
    text(ctx, 'Up / Down to choose, Enter to start', SCREEN_W / 2, 240, { ...center, color: '#ba9261' });
  }
}

function text(ctx, value, x, y, { color = '#f2e6cc', size = 10, align = 'left' } = {}) {
  ctx.font = `${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
