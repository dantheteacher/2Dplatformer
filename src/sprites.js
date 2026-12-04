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
  H: '#d9d4e8', // Oda's grey hair
  M: '#6a4c93', // Oda's coat
  m: '#4b3470', // coat shadow
  D: '#3d2618', // Oda's boots
  V: '#3a2457', // Lich's robe
  v: '#24163a', // robe shadow
  N: '#7dff9a', // Lich's green magic
  I: '#bfeaff', // ice
  i: '#6fb8e8', // ice shadow
  Q: '#c9d2ff', // wraith
  q: '#8a94d8', // wraith shadow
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
  odaStand: [
    '...HHHHH....',
    '..HHHHHHH...',
    '.HHHSSSSSH..',
    '.HHSSSESEH..',
    '.HHSSSSSS...',
    '.HH.SSSS....',
    '...MMMMMM...',
    '..MMMMMMMM..',
    '.MMMmMMMMMM.',
    '.SMMmMMMMMS.',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '..MMmYMMMM..',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '.MMMmMMMMMM.',
    '.MMMmMMMMMM.',
    '.mmmmmmmmmm.',
    '...KK..KK...',
    '...KK..KK...',
    '...DD..DD...',
    '...DDD.DDD..',
  ],
  odaWalk: [
    '...HHHHH....',
    '..HHHHHHH...',
    '.HHHSSSSSH..',
    '.HHSSSESEH..',
    '.HHSSSSSS...',
    '.HH.SSSS....',
    '...MMMMMM...',
    '..MMMMMMMM..',
    '.MMMmMMMMMM.',
    '.SMMmMMMMMS.',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '..MMmYMMMM..',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '.MMMmMMMMMM.',
    '.MMMmMMMMMM.',
    '.mmmmmmmmmm.',
    '..KK....KK..',
    '..KK....KK..',
    '..DD....DD..',
    '..DDD...DDD.',
  ],
  odaJump: [
    '...HHHHH....',
    '..HHHHHHH...',
    '.HHHSSSSSH..',
    '.HHSSSESEH..',
    '.HHSSSSSS...',
    '.HH.SSSS....',
    '...MMMMMM...',
    '..MMMMMMMM..',
    'SMMMmMMMMMMS',
    '.MMMmMMMMMM.',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '..MMmYMMMM..',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '.MMMmMMMMMM.',
    '.MMMmMMMMMM.',
    '.mmmmmmmmmm.',
    '..KK...KK...',
    '.DD....KK...',
    '.DDD...DD...',
    '.......DDD..',
  ],
  odaCheer: [
    '...HHHHH....',
    '..HHHHHHH...',
    '.HHHSSSSSH..',
    'SHHSSSESEH.S',
    'SHHSSSSSS..S',
    'SHH.SSSS...S',
    '.S.MMMMMM.S.',
    '..MMMMMMMM..',
    '.MMMmMMMMMM.',
    '.MMMmMMMMMM.',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '..MMmYMMMM..',
    '..MMmMMMMM..',
    '..MMmMMMMM..',
    '.MMMmMMMMMM.',
    '.MMMmMMMMMM.',
    '.mmmmmmmmmm.',
    '...KK..KK...',
    '...KK..KK...',
    '...DD..DD...',
    '...DDD.DDD..',
  ],
  lich: [
    '......Y.Y.Y.....',
    '......YYYYY.....',
    '.....VVVVVVV....',
    '....VVWWWWWVV...',
    '....VWWWWWWWV...',
    '....VWNNWNNWV...',
    '....VWWWWWWWV...',
    '....VVWEWEWVV...',
    '...VVVVWWWVVVV..',
    '..VVVVVVVVVVVVV.',
    '.WVVvVVVVVVVvVVW',
    '.W.VvVVVVVVVvV.W',
    '...VvVVVVVVVvV..',
    '...VvVVNVVVVvV..',
    '...VvVVVVVVVvV..',
    '..VVvVVVVVVVvVV.',
    '..VVvVVVVVVVvVV.',
    '..VVvVVVVVVVvVV.',
    '.VVVvVVVVVVVvVVV',
    '.VVvvVVVVVVVvvVV',
    '.vVvVvVvVvVvVvVv',
    '..v.v.v.v.v.v.v.',
    '................',
    '................',
  ],
  lichCast: [
    '......Y.Y.Y.....',
    '......YYYYY.....',
    '.....VVVVVVV....',
    '....VVWWWWWVV...',
    '....VWWWWWWWV...',
    '....VWNNWNNWV...',
    '....VWWWWWWWV...',
    '....VVWEWEWVV...',
    '...VVVVWWWVVVVNN',
    '..VVVVVVVVVVVVWN',
    '.WVVvVVVVVVVvVW.',
    '.W.VvVVVVVVVvV..',
    '...VvVVVVVVVvV..',
    '...VvVVNVVVVvV..',
    '...VvVVVVVVVvV..',
    '..VVvVVVVVVVvVV.',
    '..VVvVVVVVVVvVV.',
    '..VVvVVVVVVVvVV.',
    '.VVVvVVVVVVVvVVV',
    '.VVvvVVVVVVVvvVV',
    '.vVvVvVvVvVvVvVv',
    '..v.v.v.v.v.v.v.',
    '................',
    '................',
  ],
  wraith: [
    '...QQQQQQ...',
    '..QQQQQQQQ..',
    '.QQEEQQEEQQ.',
    '.QQEEQQEEQQ.',
    '.QQQQQQQQQQ.',
    '.QQQQEEQQQQ.',
    'qQQQQEEQQQQq',
    'qQQQQQQQQQQq',
    '.qQQQQQQQQq.',
    '.qQQQQQQQQq.',
    '..qQQqQQqQq.',
    '..qQ.qQ.qQ..',
    '...q..q..q..',
    '............',
  ],
  wraith2: [
    '...QQQQQQ...',
    '..QQQQQQQQ..',
    '.QQEEQQEEQQ.',
    '.QQEEQQEEQQ.',
    '.QQQQQQQQQQ.',
    '.QQQQEEQQQQ.',
    'qQQQQEEQQQQq',
    'qQQQQQQQQQQq',
    '.qQQQQQQQQq.',
    '.qQQQQQQQQq.',
    '.qQQqQQqQQ..',
    '..Qq.Qq.Qq..',
    '..q..q..q...',
    '............',
  ],
  ice: [
    '..II..',
    '.IiiI.',
    'IiFFiI',
    'IiFFiI',
    '.IiiI.',
    '..II..',
  ],
  ice2: [
    'I....I',
    '.IiiI.',
    '.iFFi.',
    '.iFFi.',
    '.IiiI.',
    'I....I',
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

// Each zone's ground uses the same recipe with different colours:
// a base, light and dark speckles, small stones (crystals in the cave),
// and a top edge (dead grass, glowing moss, or gold trim).
const GROUND_THEMES = {
  forest: {
    base: '#2b2440', light: '#362d52', dark: '#211b33',
    stone: '#453a66', stoneLight: '#5a4e80', top: '#4e5a3a', topLight: '#6b7a4f',
  },
  cave: {
    base: '#1e2340', light: '#232a4a', dark: '#181d36',
    stone: '#2a6f80', stoneLight: '#6fc8d8', top: '#2c4a6e', topLight: '#5fd0e0',
  },
  castle: {
    base: '#2e2a36', light: '#3a3544', dark: '#24202b',
    stone: '#4a4458', stoneLight: '#6a6280', top: '#5a2a2a', topLight: '#b8503a',
  },
  sky: {
    base: '#6f7499', light: '#777ca2', dark: '#686d91',
    stone: '#8a8fb4', stoneLight: '#b3b8d8', top: '#b8913f', topLight: '#f2d27a',
  },
};

/** One ground tile: earth with stones, and an edge on top if `top` is true. */
function renderGround(variant, top, theme) {
  const canvas = newCanvas(TILE, TILE);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = theme.base;
  ctx.fillRect(0, 0, TILE, TILE);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const r = hash(x + variant * 17, y + variant * 31);
      if (r > 0.9) {
        ctx.fillStyle = theme.light;
        ctx.fillRect(x, y, 1, 1);
      } else if (r < 0.04) {
        ctx.fillStyle = theme.dark;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // One or two small stones.
  for (let i = 0; i < 2; i++) {
    const sx = Math.floor(hash(variant, i) * 12) + 1;
    const sy = Math.floor(hash(i, variant) * 8) + (top ? 6 : 2);
    ctx.fillStyle = theme.stone;
    ctx.fillRect(sx, sy, 3, 2);
    ctx.fillStyle = theme.stoneLight;
    ctx.fillRect(sx, sy, 2, 1);
  }
  if (top) {
    // A solid strip with uneven tufts hanging below it.
    ctx.fillStyle = theme.top;
    ctx.fillRect(0, 0, TILE, 4);
    ctx.fillStyle = theme.topLight;
    ctx.fillRect(0, 0, TILE, 2);
    for (let x = 0; x < TILE; x++) {
      if (hash(x, variant + 5) > 0.6) {
        ctx.fillStyle = theme.top;
        ctx.fillRect(x, 4, 1, 1 + Math.floor(hash(variant, x) * 2));
      }
    }
  }
  return canvas;
}

/** Draw a ground tile. Neighbouring tiles use different variants. */
export function drawGround(ctx, column, row, x, y, top, zone = 'forest') {
  const variant = Math.floor(hash(column, row) * 4);
  const key = `ground-${zone}${variant}${top ? 'top' : ''}`;
  if (!cache.has(key)) cache.set(key, renderGround(variant, top, GROUND_THEMES[zone]));
  ctx.drawImage(cache.get(key), x, y);
}

/** A wooden plank you can jump up through. */
export function drawLedge(ctx, x, y, zone = 'forest') {
  if (zone === 'castle') {
    // An iron grate on chains.
    ctx.fillStyle = '#4a4458';
    ctx.fillRect(x, y, TILE, 4);
    ctx.fillStyle = '#8a82a0';
    ctx.fillRect(x, y, TILE, 1);
    ctx.fillStyle = '#24202b';
    for (let i = 2; i < TILE; i += 4) ctx.fillRect(x + i, y + 1, 2, 2);
    return;
  }
  if (zone === 'sky') {
    // Rope bridge: planks hanging between two ropes.
    ctx.fillStyle = '#c9a66b';
    ctx.fillRect(x, y + 1, TILE, 3);
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(x + 4, y + 1, 1, 3);
    ctx.fillRect(x + 9, y + 1, 1, 3);
    ctx.fillRect(x + 14, y + 1, 1, 3);
    ctx.fillStyle = '#e8d6a8';
    ctx.fillRect(x, y, TILE, 1); // Rope
    return;
  }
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
 * The background changes with the zone. Far things scroll slower than near
 * ones ("parallax"), which makes the world feel deep.
 *   forest: night sky, stars, hills and bare trees
 *   cave:   dark rock with glinting crystals and hanging stalactites
 *   sky:    dawn colours and drifting clouds
 * `sunrise` (0 to 1) warms the sky at the very end of the journey.
 */
export function drawBackground(ctx, view, zone = 'forest', time = 0, sunrise = 0) {
  if (zone === 'cave') return drawCaveBackground(ctx, view, time);
  if (zone === 'castle') return drawCastleBackground(ctx, view, time);
  const { width, height } = CONFIG.screen;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  if (zone === 'sky') {
    sky.addColorStop(0, mix('#1b2350', '#4f8fd8', sunrise));
    sky.addColorStop(0.7, mix('#7a4f86', '#f2b27a', sunrise));
    sky.addColorStop(1, mix('#d98a6a', '#ffe08a', sunrise));
  } else {
    sky.addColorStop(0, '#0b0a18');
    sky.addColorStop(1, '#2a2048');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  if (zone === 'sky') {
    if (sunrise > 0) {
      // The sun climbs out of the clouds.
      const sunY = height + 20 - sunrise * 150;
      ctx.fillStyle = 'rgba(255, 236, 160, 0.35)';
      ctx.beginPath();
      ctx.arc(width * 0.7, sunY, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath();
      ctx.arc(width * 0.7, sunY, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    drawStars(ctx, view, 2, 0.5 - sunrise * 0.5);
    drawClouds(ctx, view, time, 0.15, 150, 'rgba(255, 220, 230, 0.35)');
    drawClouds(ctx, view, time, 0.35, 215, 'rgba(255, 240, 245, 0.55)');
    return;
  }

  drawStars(ctx, view, 3, 1);
  drawHills(ctx, view, 0.2, 170, 26, '#1d1834');
  drawTrees(ctx, view, 0.3, 188, '#1a1530');
  drawHills(ctx, view, 0.4, 200, 20, '#171329');
}

/** Blend two #rrggbb colours: t = 0 gives a, t = 1 gives b. */
function mix(a, b, t) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const parts = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t));
  return `rgb(${parts.join(',')})`;
}

/** Stars on a repeating 64-pixel grid, scrolled at 10% speed. */
function drawStars(ctx, view, rows, alpha) {
  if (alpha <= 0) return;
  const { width } = CONFIG.screen;
  const shift = view.x * 0.1;
  ctx.globalAlpha = alpha;
  for (let gx = Math.floor(shift / 64) - 1; gx < (shift + width) / 64 + 1; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      const sx = gx * 64 + hash(gx, gy) * 64 - shift;
      const sy = gy * 40 + hash(gy, gx) * 40;
      ctx.fillStyle = hash(gx * 3, gy * 7) > 0.7 ? '#ffffff' : '#8d86b8';
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/** Bare, dead trees: a trunk and a few crooked branches, every 90 pixels or so. */
function drawTrees(ctx, view, speed, baseY, color) {
  const { width } = CONFIG.screen;
  const shift = view.x * speed;
  ctx.fillStyle = color;
  for (let i = Math.floor(shift / 90) - 1; i < (shift + width) / 90 + 1; i++) {
    const x = Math.round(i * 90 + hash(i, 1) * 50 - shift);
    const tall = 30 + Math.floor(hash(i, 2) * 30);
    const top = baseY - view.y * speed * 0.5 - tall;
    ctx.fillRect(x, top, 3, tall + 80);
    ctx.fillRect(x - 8, top + 8, 9, 2); // Branches
    ctx.fillRect(x - 8, top + 4, 2, 5);
    ctx.fillRect(x + 3, top + 14, 10, 2);
    ctx.fillRect(x + 11, top + 9, 2, 6);
  }
}

/** Soft clouds that drift slowly, even when the camera is still. */
function drawClouds(ctx, view, time, speed, baseY, color) {
  const { width } = CONFIG.screen;
  const shift = view.x * speed + time * 6 * speed;
  ctx.fillStyle = color;
  for (let i = Math.floor(shift / 140) - 1; i < (shift + width) / 140 + 1; i++) {
    const x = Math.round(i * 140 + hash(i, 9) * 60 - shift);
    const y = Math.round(baseY - view.y * speed * 0.5 + hash(9, i) * 30);
    ctx.fillRect(x, y, 56, 8);
    ctx.fillRect(x + 8, y - 6, 30, 6);
    ctx.fillRect(x + 22, y - 10, 16, 4);
  }
}

function drawCaveBackground(ctx, view, time) {
  const { width, height } = CONFIG.screen;
  ctx.fillStyle = '#0d0f1f';
  ctx.fillRect(0, 0, width, height);

  // Distant rock wall with crystals that twinkle at different times.
  const shift = view.x * 0.25;
  for (let i = Math.floor(shift / 48) - 1; i < (shift + width) / 48 + 1; i++) {
    const x = Math.round(i * 48 + hash(i, 3) * 40 - shift);
    const y = Math.round(60 + hash(3, i) * 150 - view.y * 0.15);
    const twinkle = 0.3 + 0.3 * Math.sin(time * 2 + i);
    ctx.fillStyle = `rgba(95, 208, 224, ${twinkle})`;
    ctx.fillRect(x, y, 2, 5);
    ctx.fillRect(x + 3, y + 2, 2, 3);
    ctx.fillStyle = `rgba(191, 244, 255, ${twinkle})`;
    ctx.fillRect(x, y, 1, 2);
  }

  // Stalactites hanging from the top, a little nearer.
  const near = view.x * 0.45;
  ctx.fillStyle = '#171a30';
  for (let i = Math.floor(near / 30) - 1; i < (near + width) / 30 + 1; i++) {
    const x = Math.round(i * 30 + hash(i, 4) * 12 - near);
    const long = 14 + Math.floor(hash(4, i) * 30);
    for (let step = 0; step < long; step += 3) {
      const w = Math.max(1, 8 - Math.floor((step / long) * 8));
      ctx.fillRect(x + (8 - w) / 2, step, w, 3);
    }
  }
}

/** Inside the Lich's castle: red-lit stone, towers with glowing windows, rising sparks. */
function drawCastleBackground(ctx, view, time) {
  const { width, height } = CONFIG.screen;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#120810');
  sky.addColorStop(1, '#3a1418');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Far towers: dark blocks with battlements and a few lit windows.
  const shift = view.x * 0.25;
  for (let i = Math.floor(shift / 70) - 1; i < (shift + width) / 70 + 1; i++) {
    const x = Math.round(i * 70 - shift);
    const top = Math.round(70 + hash(i, 9) * 60 - view.y * 0.1);
    ctx.fillStyle = '#1f1420';
    ctx.fillRect(x, top, 34, height - top);
    for (let b = 0; b < 34; b += 8) ctx.fillRect(x + b, top - 5, 5, 5); // Battlements
    if (hash(9, i) > 0.4) {
      const flicker = 0.6 + 0.3 * Math.sin(time * 5 + i);
      ctx.fillStyle = `rgba(255, 140, 60, ${flicker})`;
      ctx.fillRect(x + 14, top + 18, 5, 8);
    }
  }

  // Sparks drifting up from the lava below.
  for (let i = 0; i < 24; i++) {
    const rise = (time * (12 + hash(i, 2) * 10) + hash(2, i) * height) % height;
    const x = Math.round((hash(i, 6) * width + Math.sin(time + i) * 6 - view.x * 0.5) % width + width) % width;
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(hash(i, 8) * 80)}, 60, ${0.7 - rise / height * 0.6})`;
    ctx.fillRect(x, Math.round(height - rise), 1, 2);
  }
}

/** Bubbling lava. The top row of a pool gets a bright, wavy surface. */
export function drawLava(ctx, column, x, y, top, time) {
  const surface = top ? 3 : 0; // Pools are a little below the floor around them.
  ctx.fillStyle = '#c2361f';
  ctx.fillRect(x, y + surface, TILE, TILE - surface);
  ctx.fillStyle = '#ff6a2a';
  for (let i = 0; i < TILE; i += 4) {
    const blob = Math.round(Math.sin(time * 2 + column * 3 + i) * 2);
    ctx.fillRect(x + i, y + 6 + blob, 3, 3);
  }
  if (!top) return;
  for (let i = 0; i < TILE; i++) {
    const wave = Math.round(Math.sin(time * 3 + (column * TILE + i) / 5) * 1.5);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(x + i, y + surface + wave, 1, 2);
  }
  ctx.fillStyle = 'rgba(255, 120, 40, 0.25)'; // Glow above the surface
  ctx.fillRect(x, y - 6, TILE, 6);
}

/**
 * One tile of a lava geyser. Erupting: a roaring column of lava from floor to
 * ceiling. Quiet: only a small vent on the floor that bubbles.
 */
export function drawGeyser(ctx, column, x, y, erupting, bottom, time) {
  if (!erupting) {
    if (!bottom) return;
    ctx.fillStyle = '#3a1418';
    ctx.fillRect(x + 3, y + TILE - 3, TILE - 6, 3);
    const bubble = Math.floor(time * 3 + column) % 3;
    ctx.fillStyle = '#ff6a2a';
    ctx.fillRect(x + 5 + bubble * 2, y + TILE - 4 - bubble, 2, 2);
    return;
  }
  ctx.fillStyle = 'rgba(255, 120, 40, 0.3)'; // Heat glow on both sides
  ctx.fillRect(x - 4, y, TILE + 8, TILE);
  ctx.fillStyle = '#c2361f';
  ctx.fillRect(x + 1, y, TILE - 2, TILE);
  for (let i = 0; i < 4; i++) {
    // Bright blobs racing upwards.
    const rise = Math.floor((time * 90 + i * 23 + y) % TILE);
    const sway = Math.round(Math.sin(time * 8 + i + y) * 2);
    ctx.fillStyle = i % 2 === 0 ? '#ff6a2a' : '#ffd36b';
    ctx.fillRect(x + 4 + (i % 2) * 5 + sway, y + TILE - rise, 3, 3);
  }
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

/** An ember to collect: a small flame that flickers. */
export function drawEmber(ctx, x, y, time) {
  const flicker = Math.floor(time * 10 + x) % 2;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 8);
  glow.addColorStop(0, 'rgba(255, 160, 60, 0.45)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(Math.round(x) - 8, Math.round(y) - 8, 16, 16);
  ctx.fillStyle = '#ff7a2f';
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 5);
  ctx.fillRect(Math.round(x) - 1 + flicker, Math.round(y) - 4, 2, 2);
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(Math.round(x) - 1, Math.round(y), 2, 2);
}

/**
 * Teacher Oda at the summit: a tall lamplighter in a purple coat, holding a
 * big lantern on a pole. (x, y) is the middle of her feet.
 */
export function drawOda(ctx, x, y, time) {
  const left = Math.round(x) - 6;
  const top = Math.round(y) - 26;
  ctx.fillStyle = '#d9d4e8'; // Grey hair
  ctx.fillRect(left + 2, top, 9, 4);
  ctx.fillRect(left + 1, top + 2, 2, 6);
  ctx.fillStyle = '#f5d0a9'; // Face
  ctx.fillRect(left + 3, top + 3, 7, 6);
  ctx.fillStyle = '#12111f';
  ctx.fillRect(left + 4, top + 5, 1, 1); // Eyes, looking left towards Pim
  ctx.fillRect(left + 7, top + 5, 1, 1);
  ctx.fillStyle = '#6a4c93'; // Long coat
  ctx.fillRect(left + 1, top + 9, 11, 15);
  ctx.fillStyle = '#4b3470';
  ctx.fillRect(left + 6, top + 9, 1, 15);
  ctx.fillRect(left + 1, top + 21, 11, 3);
  ctx.fillStyle = '#3d2618'; // Boots
  ctx.fillRect(left + 2, top + 24, 3, 2);
  ctx.fillRect(left + 8, top + 24, 3, 2);
  // Lantern pole and a swinging lantern.
  ctx.fillStyle = '#5e3b27';
  ctx.fillRect(left + 13, top - 8, 2, 34);
  const swing = Math.round(Math.sin(time * 2) * 2);
  ctx.fillRect(left + 14, top - 8, 6 + swing, 1);
  ctx.fillStyle = 'rgba(255, 224, 138, 0.25)';
  ctx.fillRect(left + 13 + swing, top - 10, 14, 14);
  ctx.fillStyle = '#3d3757';
  ctx.fillRect(left + 17 + swing, top - 7, 6, 2);
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(left + 17 + swing, top - 5, 6, 6);
}
