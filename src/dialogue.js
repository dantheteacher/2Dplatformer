// dialogue.js - a text box that types itself out, one letter at a time.
//
// While a dialogue is open the world is frozen (game.js stops updating it).
// Press jump or Enter to show the whole line at once; press again for the
// next line. After the last line the dialogue closes.

import { CONFIG } from './config.js';

const LETTERS_PER_SECOND = 40;
const { width: SCREEN_W, height: SCREEN_H } = CONFIG.screen;

export class Dialogue {
  /** `lines` is a list of { speaker, text }. */
  constructor(lines) {
    this.lines = lines;
    this.index = 0; // Which line is showing.
    this.shown = 0; // How many letters of it are visible (can be fractional).
    this.done = false;
  }

  get line() {
    return this.lines[this.index];
  }

  update(dt, input) {
    this.shown = Math.min(this.line.text.length, this.shown + LETTERS_PER_SECOND * dt);
    if (!input.pressed('jump') && !input.pressed('confirm')) return;
    if (this.shown < this.line.text.length) {
      this.shown = this.line.text.length; // Impatient? Show it all now.
    } else if (this.index < this.lines.length - 1) {
      this.index++;
      this.shown = 0;
    } else {
      this.done = true;
    }
  }

  draw(ctx) {
    const boxY = SCREEN_H - 74;
    ctx.fillStyle = 'rgba(11, 10, 24, 0.88)';
    ctx.fillRect(12, boxY, SCREEN_W - 24, 62);
    ctx.fillStyle = '#6a62a8';
    ctx.fillRect(12, boxY, SCREEN_W - 24, 1); // A thin border
    ctx.fillRect(12, boxY + 61, SCREEN_W - 24, 1);

    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#f2c14e';
    ctx.fillText(this.line.speaker, 22, boxY + 8);

    // Word-wrap the visible part of the line to fit the box.
    const visible = this.line.text.slice(0, Math.floor(this.shown));
    ctx.fillStyle = '#e8e4ff';
    wrap(ctx, visible, SCREEN_W - 48).forEach((row, i) => {
      ctx.fillText(row, 22, boxY + 24 + i * 12);
    });

    // A blinking arrow once the line is complete.
    if (this.shown >= this.line.text.length && Math.floor(performanceNow() * 2) % 2 === 0) {
      ctx.fillStyle = '#f2c14e';
      ctx.fillText('>', SCREEN_W - 30, boxY + 46);
    }
  }
}

/** Split text into rows no wider than `maxWidth` pixels. */
function wrap(ctx, text, maxWidth) {
  const rows = [''];
  for (const word of text.split(' ')) {
    const tryRow = rows[rows.length - 1] ? `${rows[rows.length - 1]} ${word}` : word;
    if (ctx.measureText(tryRow).width > maxWidth && rows[rows.length - 1]) rows.push(word);
    else rows[rows.length - 1] = tryRow;
  }
  return rows;
}

function performanceNow() {
  return performance.now() / 1000;
}
