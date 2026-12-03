// menu.js - the title screen: pick the tutorial or the journey.

import { CONFIG } from './config.js';
import { drawBackground, drawLamp } from './sprites.js';

const { width: SCREEN_W } = CONFIG.screen;

export const MENU_CHOICES = [
  { level: 'tutorial', text: 'Tutorial', note: 'Learn to jump, stomp and cast spells' },
  { level: 'journey', text: 'The Journey', note: 'Forest, cave and sky: bring Oda her lunch' },
];

export class Menu {
  constructor(input) {
    this.input = input;
    this.selected = 0;
    this.time = 0;
    this.choice = null; // Set to a level name when the player picks one.
  }

  update(dt) {
    this.time += dt;
    const count = MENU_CHOICES.length;
    // Up is also jump, so the jump keys move the cursor up here.
    if (this.input.pressed('jump')) this.selected = (this.selected + count - 1) % count;
    if (this.input.pressed('down')) this.selected = (this.selected + 1) % count;
    if (this.input.pressed('confirm')) this.choice = MENU_CHOICES[this.selected].level;
    this.input.endStep();
  }

  draw(ctx) {
    drawBackground(ctx, { x: this.time * 12, y: 0 }, 'forest', this.time);
    drawLamp(ctx, SCREEN_W / 2 - 120, 140, true);
    drawLamp(ctx, SCREEN_W / 2 + 120, 140, true);

    const center = { align: 'center' };
    text(ctx, 'THE LAST LAMPLIGHTER', SCREEN_W / 2, 50, { ...center, size: 20, color: '#f2c14e' });
    MENU_CHOICES.forEach((choice, i) => {
      const picked = i === this.selected;
      const y = 130 + i * 34;
      text(ctx, `${picked ? '> ' : ''}${choice.text}${picked ? ' <' : ''}`, SCREEN_W / 2, y,
        { ...center, size: 12, color: picked ? '#ffffff' : '#8d86b8' });
      if (picked) text(ctx, choice.note, SCREEN_W / 2, y + 15, { ...center, color: '#bdb6e6' });
    });
    text(ctx, 'Up / Down to choose, Enter to start', SCREEN_W / 2, 240, { ...center, color: '#8d86b8' });
  }
}

function text(ctx, value, x, y, { color = '#e8e4ff', size = 10, align = 'left' } = {}) {
  ctx.font = `${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
