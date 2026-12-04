// main.js - starts the game and runs the animation loop.

import { CONFIG } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { Music } from './music.js';
import { Menu } from './menu.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const { width, height } = CONFIG.screen;
canvas.width = width;
canvas.height = height;

// Scale by a whole number of real screen pixels, so every game pixel stays the
// same size. devicePixelRatio is 2 on most high-resolution ("retina") screens.
function fitToWindow() {
  const ratio = window.devicePixelRatio || 1;
  const fit = Math.min(window.innerWidth / width, window.innerHeight / height);
  const scale = Math.max(1, Math.floor(fit * ratio)) / ratio;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
}
window.addEventListener('resize', fitToWindow);
fitToWindow();

const input = new Input();
input.attach(window);

// The screen showing right now: the title menu, or a Game.
let menu = new Menu(input);
let game = null;

function startLevel(level) {
  menu = null;
  game = new Game(input, { level });
  game.muted = music.muted; // Keep the music choice between levels.
  window.game = game; // Lets you inspect the game from the browser console.
}

window.addEventListener('blur', () => game?.pause());

// Browsers block sound until the player interacts, so start on the first
// key press or click.
const music = new Music();
window.music = music; // For poking at from the browser console.
const startMusic = () => music.start();
window.addEventListener('keydown', startMusic, { once: true });
window.addEventListener('pointerdown', startMusic, { once: true });

let lastTime = performance.now();

function frame(now) {
  const seconds = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  if (menu) {
    menu.update(seconds);
    menu.draw(ctx);
    music.setSong('forest');
    if (menu.choice) startLevel(menu.choice);
  } else {
    game.advance(seconds);
    game.draw(ctx);
    // The game decides; the music follows.
    music.setMuted(game.muted);
    music.setPaused(game.state === 'paused');
    music.setSong(game.zone);
    for (const event of game.events) music.sfx(event);
    game.events.length = 0;
    if (game.exit === 'journey' || game.exit === 'bonus') startLevel(game.exit);
    else if (game.exit === 'menu') {
      game = null;
      menu = new Menu(input);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
