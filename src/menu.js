// menu.js - the title screen: pick the tutorial, the journey, or (once all
// 20 embers are found) the bonus level. B starts the bonus level even while it
// is locked, as a testing shortcut.

import { CONFIG } from './config.js';
import { drawBackground, drawLamp } from './sprites.js';
import { isBonusUnlocked } from './progress.js';

const { width: SCREEN_W } = CONFIG.screen;

export const MENU_CHOICES = [
  { level: 'tutorial', text: 'Tutorial', note: 'Learn to jump, stomp and cast spells' },
  { level: 'journey', text: 'The Journey', note: 'Forest, cave and sky: bring Oda her lunch' },
  { level: 'bonus', text: "Bonus: Oda's Way Home", note: 'Play as Oda. Beware the Lich!', locked: 'Find all 20 embers in The Journey to unlock' },
];

export class Menu {
  constructor(input) {
    this.input = input;
    this.selected = 0;
    this.time = 0;
    this.choice = null; // Set to a level name when the player picks one.
    this.bonusUnlocked = isBonusUnlocked();
  }

  isLocked(choice) {
    return choice.locked && !this.bonusUnlocked;
  }

  update(dt) {
    this.time += dt;
    const count = MENU_CHOICES.length;
    // Up is also jump, so the jump keys move the cursor up here.
    if (this.input.pressed('jump')) this.selected = (this.selected + count - 1) % count;
    if (this.input.pressed('down')) this.selected = (this.selected + 1) % count;
    const picked = MENU_CHOICES[this.selected];
    if (this.input.pressed('confirm') && !this.isLocked(picked)) this.choice = picked.level;
    if (this.input.pressed('bonus')) this.choice = 'bonus'; // Testing shortcut.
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
      const y = 110 + i * 34;
      const locked = this.isLocked(choice);
      const name = locked ? `${choice.text} (locked)` : choice.text;
      text(ctx, `${picked ? '> ' : ''}${name}${picked ? ' <' : ''}`, SCREEN_W / 2, y,
        { ...center, size: 12, color: picked ? '#ffffff' : '#8d86b8' });
      if (picked) {
        text(ctx, locked ? choice.locked : choice.note, SCREEN_W / 2, y + 15,
          { ...center, color: locked ? '#e0a070' : '#bdb6e6' });
      }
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
