// sprites.js - all the pixel art, drawn from text.
//
// Each sprite is a list of rows. Every character is one pixel, and the
// PALETTE says which colour it is ('.' is see-through). The first time a
// sprite is drawn it is painted once onto a small hidden canvas, and after
// that the game just copies that canvas, which is fast.
//
// Tiles (ground, stones) are made by code instead of by hand, so that each one
// can look a little different.

import { CONFIG } from './config.js';

const TILE = CONFIG.tile;

const PALETTE = {
  K: '#1a1626', // outline / dark
  E: '#12111f', // eyes
  Y: '#f2c14e', // Pim's coat
  y: '#c9952e', // coat shadow
  S: '#f5d0a9', // skin
  B: '#3b4a8c', // Pim's hat
  b: '#2a3466', // hat shadow
  O: '#6b4226', // boots
  L: '#ffe08a', // lantern glow
  W: '#e8e4d8', // bone
  w: '#b8b2a0', // bone shadow
  G: '#7fb069', // zombie skin
  g: '#4f7a45', // zombie shadow
  C: '#5b4a7a', // zombie clothes
  c: '#3e3257', // clothes shadow
  R: '#e03b3b', // red eye
  P: '#f0a0b8', // pig
  p: '#d97a98', // pig shadow
  F: '#ffffff', // feathers
  f: '#c9d6ff', // feather shadow
  o: '#ff7a2f', // fire, outside
  h: '#ffd36b', // fire, hot middle
};

const ART = {
  pimStand: [
    '....bb....',
    '...bBBb...',
    '..bBBBBb..',
    '.bBBBBBBb.',
    'bbbbbbbbbb',
    '..SSSSSS..',
    '..SSSESE..',
    '..SSSSSS..',
    '..yYYYYy..',
    '.YYYYYYYY.',
    'SYYYyYYYYS',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.yyyyyyyy.',
    '..KK..KK..',
    '..KK..KK..',
    '..OO..OO..',
    '..OOO.OOO.',
  ],
  pimWalk: [
    '....bb....',
    '...bBBb...',
    '..bBBBBb..',
    '.bBBBBBBb.',
    'bbbbbbbbbb',
    '..SSSSSS..',
    '..SSSESE..',
    '..SSSSSS..',
    '..yYYYYy..',
    '.YYYYYYYY.',
    'SYYYyYYYYS',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.yyyyyyyy.',
    '.KK....KK.',
    '.KK....KK.',
    'OO......OO',
    'OOO.....OO',
  ],
  pimJump: [
    '....bb....',
    '...bBBb...',
    '..bBBBBb..',
    '.bBBBBBBb.',
    'bbbbbbbbbb',
    '..SSSSSS..',
    '..SSSESE..',
    '..SSSSSS..',
    'S.yYYYYy.S',
    'SYYYYYYYYS',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.yyyyyyyy.',
    '..KKKKKK..',
    '..OO..OO..',
    '..OO..OO..',
    '..........',
  ],
  // Celebrating at the cabin: both hands up, then waving out to the sides.
  pimCheer: [
    'S...bb...S',
    'Y..bBBb..Y',
    'Y.bBBBBb.Y',
    'YbBBBBBBbY',
    'bbbbbbbbbb',
    'Y.SSSSSS.Y',
    'YYSSSESEYY',
    '.ySSSEESy.',
    '..yYYYYy..',
    '.YYYYYYYY.',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.yyyyyyyy.',
    '..KKKKKK..',
    '..OO..OO..',
    '..OO..OO..',
    '..........',
  ],
  pimWave: [
    '....bb....',
    '...bBBb...',
    '..bBBBBb..',
    '.bBBBBBBb.',
    'SbbbbbbbbS',
    'Y.SSSSSS.Y',
    'YYSSSESEYY',
    '.ySSSEESy.',
    '..yYYYYy..',
    '.YYYYYYYY.',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.YYYyYYYY.',
    '.yyyyyyyy.',
    '..KKKKKK..',
    '..OO..OO..',
    '..OO..OO..',
    '..........',
  ],
  skeleton: [
    '...WWWWWW...',
    '..WWWWWWWW..',
    '..WEEWWEEW..',
    '..WEEWWEEW..',
    '..wWWWWWWw..',
    '...WEWEWE...',
    '....wwww....',
    '.....WW.....',
    '..WWWWWWWW..',
    '.W.WEWEWE.W.',
    '.W.WWWWWW.W.',
    '...WEWEWE...',
    '....WWWW....',
    '....W..W....',
    '....W..W....',
    '...WW..WW...',
  ],
  skeletonWalk: [
    '...WWWWWW...',
    '..WWWWWWWW..',
    '..WEEWWEEW..',
    '..WEEWWEEW..',
    '..wWWWWWWw..',
    '...WEWEWE...',
    '....wwww....',
    '.....WW.....',
    '..WWWWWWWW..',
    '.W.WEWEWE.W.',
    'W..WWWWWW..W',
    '...WEWEWE...',
    '....WWWW....',
    '...W....W...',
    '...W....W...',
    '..WW....WW..',
  ],
  bones: [
    '............',
    '..W..WWW..W.',
    '.WWWWEWEWWWW',
    'wwWWWWWWWwww',
  ],
  zombie: [
    '...gggggg...',
    '..gGGGGGGg..',
    '..GGGGGGGG..',
    '..GGGRGGGR..',
    '..GGGGGGGG..',
    '..GGgEEgGG..',
    '...GGGGGG...',
    '....GGGG....',
    '..CCCCCCCC..',
    '.CCCCCCCCGGG',
    '.CCcCCCCCggg',
    '.CCcCCCCC...',
    '.CCcCCCCC...',
    '.CCCCCCCC...',
    '..cccccccc..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..ccc..ccc..',
    '..GGG..GGG..',
    '..GGG..GGG..',
    '..ggg..ggg..',
    '.gggg..gggg.',
  ],
  zombieWalk: [
    '...gggggg...',
    '..gGGGGGGg..',
    '..GGGGGGGG..',
    '..GGGRGGGR..',
    '..GGGGGGGG..',
    '..GGgEEgGG..',
    '...GGGGGG...',
    '....GGGG....',
    '..CCCCCCCC..',
    '.CCCCCCCCGGG',
    '.CCcCCCCCggg',
    '.CCcCCCCC...',
    '.CCcCCCCC...',
    '.CCCCCCCC...',
    '..cccccccc..',
    '..CCC..CCC..',
    '.CCC....CCC.',
    '.ccc....ccc.',
    '.GGG....GGG.',
    '.GGG....GGG.',
    '.ggg....ggg.',
    'gggg....gggg',
  ],
  zombieDown: [
    '............',
    '.gGGC.CCGGg.',
    'gGGCCCCCCGGg',
    'ggccccccccgg',
  ],
  pig: [
    '..pp....pp....',
    '..pPP..PPp....',
    '..PPPPPPPPPP..',
    '.PPPPPPPPEPP..',
    '.PPPPPPPPPPPpp',
    '.PPPPPPPPPPpEp',
    'PPPPPPPPPPPPpp',
    '.PPPPPPPPPPPP.',
    '.pPPPPPPPPPPp.',
    '..pppppppppp..',
    '..pp.pp..pp.pp',
    '..pp.pp..pp.pp',
  ],
  pigDown: [
    '..............',
    '..pPPPPPPPPp..',
    '.pPPEPPPPPPPpp',
    'pppppppppppppp',
  ],
  wingUp: [
    'F.......',
    'FFF.....',
    'fFFFF...',
    '.ffFFFF.',
  ],
  wingDown: [
    '........',
    '........',
    'FFFFFFF.',
    '.fffff..',
  ],
  fireball: [
    '..oo..',
    '.ohho.',
    'ohFFho',
    'ohFFho',
    '.ohho.',
    '..oo..',
  ],
  fireball2: [
    '.o.o..',
    '.ohho.',
    'ohFhho',
    'ohhFho',
    '.ohho.',
    '..o.o.',
  ],
};

// Check the art once, so a typo shows up as a clear error.
for (const [name, rows] of Object.entries(ART)) {
  for (const row of rows) {
    if (row.length !== rows[0].length) throw new Error(`Sprite "${name}" has uneven rows`);
    for (const ch of row) {
      if (ch !== '.' && !(ch in PALETTE)) throw new Error(`Sprite "${name}" uses unknown colour "${ch}"`);
    }
  }
}

const cache = new Map();

function newCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Paint a sprite onto its own canvas, mirrored if `flip` is true. */
function render(name, flip) {
  const rows = ART[name];
  const canvas = newCanvas(rows[0].length, rows.length);
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      ctx.fillStyle = PALETTE[ch];
      ctx.fillRect(flip ? row.length - 1 - x : x, y, 1, 1);
    });
  });
  return canvas;
}

/**
 * Draw a sprite with its top-left corner at (x, y). The art faces right;
 * `flip` mirrors it to face left.
 */
export function drawSprite(ctx, name, x, y, flip = false) {
  const key = `${name}${flip ? '<' : '>'}`;
  if (!cache.has(key)) cache.set(key, render(name, flip));
  ctx.drawImage(cache.get(key), Math.round(x), Math.round(y));
}

/** Size of a sprite in pixels, for centring it on a body. */
export function spriteSize(name) {
  return { width: ART[name][0].length, height: ART[name].length };
}

// --- Tiles ---------------------------------------------------------------------

/** A fixed "random" number from 0 to 1 for a position, so tiles never flicker. */
function hash(a, b) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Packed earth with a few stones; a mossy top edge if `top` is true. */
function renderGround(variant, top) {
  const canvas = newCanvas(TILE, TILE);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2b2440';
  ctx.fillRect(0, 0, TILE, TILE);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const r = hash(x + variant * 17, y + variant * 31);
      if (r > 0.9) {
        ctx.fillStyle = '#362d52';
        ctx.fillRect(x, y, 1, 1);
      } else if (r < 0.04) {
        ctx.fillStyle = '#211b33';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // One or two small stones.
  for (let i = 0; i < 2; i++) {
    const sx = Math.floor(hash(variant, i) * 12) + 1;
    const sy = Math.floor(hash(i, variant) * 8) + (top ? 6 : 2);
    ctx.fillStyle = '#453a66';
    ctx.fillRect(sx, sy, 3, 2);
    ctx.fillStyle = '#5a4e80';
    ctx.fillRect(sx, sy, 2, 1);
  }
  if (top) {
    // Dead grass: a solid strip with uneven blades on top.
    ctx.fillStyle = '#4e5a3a';
    ctx.fillRect(0, 0, TILE, 4);
    ctx.fillStyle = '#6b7a4f';
    ctx.fillRect(0, 0, TILE, 2);
    for (let x = 0; x < TILE; x++) {
      if (hash(x, variant + 5) > 0.6) {
        ctx.fillStyle = '#4e5a3a';
        ctx.fillRect(x, 4, 1, 1 + Math.floor(hash(variant, x) * 2));
      }
    }
  }
  return canvas;
}

/** Draw a ground tile. Neighbouring tiles use different variants. */
export function drawGround(ctx, column, row, x, y, top) {
  const variant = Math.floor(hash(column, row) * 4);
  const key = `ground${variant}${top ? 'top' : ''}`;
  if (!cache.has(key)) cache.set(key, renderGround(variant, top));
  ctx.drawImage(cache.get(key), x, y);
}

/** A wooden plank you can jump up through. */
export function drawLedge(ctx, x, y) {
  ctx.fillStyle = '#8b5a3c';
  ctx.fillRect(x, y, TILE, 5);
  ctx.fillStyle = '#b07a52';
  ctx.fillRect(x, y, TILE, 1);
  ctx.fillStyle = '#5e3b27';
  ctx.fillRect(x, y + 4, TILE, 1);
  ctx.fillRect(x + 15, y + 1, 1, 3); // Gap between planks
  ctx.fillStyle = '#2b2440';
  ctx.fillRect(x + 2, y + 2, 1, 1); // Nails
  ctx.fillRect(x + 12, y + 2, 1, 1);
}

/** Iron bars. `color` tells the gate types apart. */
export function drawBars(ctx, x, y, color, light) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y, 3, TILE);
  ctx.fillRect(x + 10, y, 3, TILE);
  ctx.fillRect(x, y + 6, TILE, 2); // Cross bar
  ctx.fillStyle = light;
  ctx.fillRect(x + 2, y, 1, TILE);
  ctx.fillRect(x + 10, y, 1, TILE);
}

/**
 * A street lamp: the checkpoint. Lit (glowing) once you have reached it,
 * since Pim is a lamplighter.
 */
export function drawLamp(ctx, x, y, lit, glass = '#f2c14e') {
  ctx.fillStyle = '#3d3757';
  ctx.fillRect(x - 1, y - 28, 2, 28); // Post
  ctx.fillRect(x - 3, y - 2, 6, 2); // Foot
  if (lit) {
    // A soft round glow that fades out towards the edge.
    const glow = ctx.createRadialGradient(x, y - 32, 2, x, y - 32, 22);
    glow.addColorStop(0, 'rgba(255, 224, 138, 0.35)');
    glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 22, y - 54, 44, 44);
  }
  ctx.fillStyle = '#3d3757';
  ctx.fillRect(x - 5, y - 38, 10, 2); // Cap
  ctx.fillRect(x - 4, y - 29, 8, 1); // Base of the glass
  ctx.fillStyle = lit ? glass : '#57536f';
  ctx.fillRect(x - 3, y - 36, 6, 7); // Glass
  if (lit) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 1, y - 34, 2, 3); // Flame
  }
}

// --- Background ------------------------------------------------------------------

/**
 * Night sky, stars and two rows of hills. Far things scroll slower than near
 * ones ("parallax"), which makes the world feel deep.
 */
export function drawBackground(ctx, view) {
  const { width, height } = CONFIG.screen;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0b0a18');
  sky.addColorStop(1, '#2a2048');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars: placed on a repeating 64-pixel grid, scrolled at 10% speed.
  const starShift = view.x * 0.1;
  for (let gx = Math.floor(starShift / 64) - 1; gx < (starShift + width) / 64 + 1; gx++) {
    for (let gy = 0; gy < 3; gy++) {
      const sx = gx * 64 + hash(gx, gy) * 64 - starShift;
      const sy = gy * 40 + hash(gy, gx) * 40;
      ctx.fillStyle = hash(gx * 3, gy * 7) > 0.7 ? '#ffffff' : '#8d86b8';
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
    }
  }

  drawHills(ctx, view, 0.2, 170, 26, '#1d1834');
  drawHills(ctx, view, 0.4, 200, 20, '#171329');
}

function drawHills(ctx, view, speed, baseY, size, color) {
  const { width, height } = CONFIG.screen;
  const shift = view.x * speed;
  ctx.fillStyle = color;
  for (let x = 0; x < width; x += 2) {
    const wx = x + shift;
    const top = baseY - view.y * speed * 0.5
      - Math.sin(wx / 60) * size * 0.6 - Math.sin(wx / 23) * size * 0.25;
    ctx.fillRect(x, Math.round(top), 2, height);
  }
}

/**
 * The cabin at the end of the tutorial. `doorX` is the middle of the door and
 * `groundY` is the ground it stands on. `time` animates the chimney smoke, and
 * the door glows warmly once Pim has arrived.
 */
export function drawCabin(ctx, doorX, groundY, time, arrived) {
  const left = doorX - 36;
  const wallTop = groundY - 34;

  // Chimney and smoke (drawn first, so the roof covers its base).
  ctx.fillStyle = '#5a4e80';
  ctx.fillRect(left + 50, wallTop - 26, 8, 18);
  ctx.fillStyle = '#453a66';
  ctx.fillRect(left + 49, wallTop - 28, 10, 3);
  for (let i = 0; i < 3; i++) {
    const rise = (time * 8 + i * 9) % 27; // Each puff drifts up, then starts again.
    ctx.fillStyle = `rgba(200, 196, 220, ${0.5 - rise / 60})`;
    ctx.fillRect(Math.round(left + 52 + Math.sin(time + i) * 2), Math.round(wallTop - 32 - rise), 4, 3);
  }

  // Log walls: stripes of light and dark wood.
  for (let y = 0; y < 34; y += 4) {
    ctx.fillStyle = '#8b5a3c';
    ctx.fillRect(left + 4, wallTop + y, 64, 3);
    ctx.fillStyle = '#5e3b27';
    ctx.fillRect(left + 4, wallTop + y + 3, 64, 1);
    ctx.fillStyle = '#a8724c'; // Log ends sticking out at the corners
    ctx.fillRect(left + 2, wallTop + y, 3, 3);
    ctx.fillRect(left + 67, wallTop + y, 3, 3);
  }

  // Roof: a stepped triangle, one row narrower every 2 pixels.
  for (let row = 0; row < 12; row++) {
    const inset = row * 3;
    ctx.fillStyle = row % 3 === 0 ? '#7a2f3a' : '#9c3d4a';
    ctx.fillRect(left + inset, wallTop - 2 - row * 2, 72 - inset * 2, 2);
  }

  // Window with a warm light inside.
  ctx.fillStyle = '#3d2618';
  ctx.fillRect(left + 46, wallTop + 9, 14, 12);
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(left + 48, wallTop + 11, 10, 8);
  ctx.fillStyle = '#3d2618';
  ctx.fillRect(left + 52, wallTop + 11, 2, 8); // Window cross
  ctx.fillRect(left + 48, wallTop + 14, 10, 2);

  // Door: open and glowing once Pim has arrived.
  ctx.fillStyle = '#3d2618';
  ctx.fillRect(doorX - 9, groundY - 24, 18, 24);
  ctx.fillStyle = arrived ? '#ffe08a' : '#6b4226';
  ctx.fillRect(doorX - 7, groundY - 22, 14, 22);
  if (!arrived) {
    ctx.fillStyle = '#5e3b27';
    ctx.fillRect(doorX - 1, groundY - 22, 1, 22); // Planks
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(doorX + 4, groundY - 12, 2, 2); // Handle
  } else {
    const glow = ctx.createRadialGradient(doorX, groundY - 10, 4, doorX, groundY - 10, 30);
    glow.addColorStop(0, 'rgba(255, 224, 138, 0.35)');
    glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(doorX - 30, groundY - 40, 60, 40);
  }
}
