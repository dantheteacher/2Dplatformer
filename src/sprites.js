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
  K: '#1a0f06', // outline / dark
  E: '#120a04', // eyes
  S: '#e0a87e', // skin
  s: '#b07a55', // skin shadow
  H: '#8a3b1e', // Elle's auburn hair
  h: '#5e2612', // hair shadow
  T: '#2f9a8f', // Elle's teal cloak and scarf
  t: '#1f6b64', // cloak shadow
  U: '#e8d8b0', // Elle's sand-coloured tunic
  u: '#bfa77a', // tunic shadow
  O: '#5a3a1e', // boots, axe handle
  A: '#a8a49a', // soldiers' steel armour
  a: '#66625a', // armour shadow
  R: '#9c2a22', // crimson tabard: the Dark King's colour
  r: '#641712', // tabard shadow
  W: '#f2f0e8', // blade shine, white
  L: '#ffb83a', // a drone's amber eye
  B: '#c08a3e', // drone bronze
  b: '#7c532d', // bronze shadow
  F: '#e6f6ff', // glassy wings
  f: '#9fc6e0', // wing shadow
  o: '#ff7a2f', // fire, outside
  y: '#ffd36b', // fire, hot middle
  I: '#bfeaff', // ice
  i: '#6fb8e8', // ice shadow
  V: '#3a2848', // the Dark King's robe
  v: '#140c1c', // robe shadow, the dark inside his hood
  N: '#ff4a3a', // glowing red eyes
  G: '#e8c060', // the Dark King's gold crown
  M: '#e070ff', // the Dark King's shadow magic
  Q: '#4a3658', // shade
  q: '#2a1e36', // shade shadow
};

// The heroes are built from parts (head, body and legs), so a walking frame
// only needs new legs, and a cheering frame only needs hands in the air.

/** Put hands ('S') at both edges of the given rows. */
function withHands(rows, which) {
  return rows.map((row, i) => (which.includes(i) ? `S${row.slice(1, -1)}S` : row));
}

// Young Elle (tutorial): 10 by 18. Auburn ponytail, teal scarf.
const YOUNG_HEAD = [
  '...hhhh...',
  '..hHHHHh..',
  '.hHHHHHHh.',
  'hhHHSSSSH.',
  'hhHSSSESE.',
  'h.HSSSSSS.',
  'h...SSSs..',
  '..TTTTTT..',
];
const YOUNG_BODY = [
  '.TTtTTTTT.',
  'SUUUUUUUUS',
  '.UUUUUUUU.',
  '.UUuuuuUU.',
  '.UUUUUUUU.',
  '.uuuuuuuu.',
];
const YOUNG_LEGS = {
  stand: ['..KK..KK..', '..KK..KK..', '..OO..OO..', '..OOO.OOO.'],
  walk: ['.KK....KK.', '.KK....KK.', 'OO......OO', 'OOO.....OO'],
  jump: ['..KKKKKK..', '..OO..OO..', '..OO..OO..', '..........'],
};
const YOUNG_BODY_UP = ['.TTtTTTTT.', '.UUUUUUUU.', ...YOUNG_BODY.slice(2)];

// Grown-up Elle (levels 1 and 2): 12 by 22. Teal hooded cloak.
const ELLE_HEAD = [
  '....TTTT....',
  '...TTTTTT...',
  '..TTHHHHHT..',
  '..THHSSSSS..',
  '..THSSSESE..',
  '..TTHSSSSS..',
  '..TTH.SSs...',
  '..TTTTTTTT..',
];
const ELLE_BODY = [
  '.TTtUUUUtTT.',
  '.TTtUUUUUtT.',
  '.TtUUUUUUUt.',
  '.TtSUUUUUUS.',
  '.TtUUuuuuUt.',
  '.TtUUUUUUUt.',
  '.TtUUUUUUUt.',
  '.ttUUUUUUUt.',
  '..tUUUUUUt..',
  '...uuuuuu...',
];
const ELLE_LEGS = {
  stand: ['...KK..KK...', '...KK..KK...', '...OO..OO...', '...OOO.OOO..'],
  walk: ['..KK....KK..', '..KK....KK..', '..OO....OO..', '..OOO...OOO.'],
  jump: ['..KK...KK...', '.OO....KK...', '.OOO...OO...', '.......OOO..'],
};
const ELLE_BODY_UP = ['STTtUUUUtTTS', ...ELLE_BODY.slice(1, 3), '.TtUUUUUUUt.', ...ELLE_BODY.slice(4)];

// Sword soldier legs: standing, then mid-stride.
const SWORD_TOP = [
  '....aAAa....',
  '...aAAAAa...',
  '...AAAAAAa..',
  '...AEEaEEa.W',
  '...aAAAAAa.W',
  '....aaaa...W',
  '..aRRRRRRa.W',
  '.aARRrRRRAaW',
  '.A.RRrRRR.SK',
  '.S.RRrRRR..K',
  '...RRRRRR...',
  '...rrrrrr...',
];

const AXE_TOP = [
  '...aAAAAa...',
  '..aAAAAAAaW.',
  '..AAAAAAAAWW',
  '..AaEEaEEaWW',
  '..AAAAAAAAWW',
  '...aAAAAa.WO',
  '..aaaaaaaa.O',
  '.aARRRRRRAaO',
  'aAARRrRRRAAO',
  'aA.RRrRRR.aO',
  'aA.RRrRRR.aa',
  '.a.RRrRRR..O',
  '...RRRRRR..O',
  '..aAAAAAAa.O',
  '..arrrrrra..',
  '..AAA..AAA..',
];

const KING_HOOD = [
  '.....G.G.G......',
  '.....GGGGG......',
  '....VVVVVVV.....',
  '...VVVVVVVVV....',
  '...VVvvvvvVVV...',
  '..VVvvvvvvvVV...',
  '..VVvNNvNNvVV...',
  '..VVvvvvvvvVV...',
  '..VVVvvvvvVVV...',
];
const KING_ROBE = [
  '..VVvVVRVVVVvV..',
  '..VVvVVRVVVVvV..',
  '..VVVvVRVVVVvVV.',
  '.VVVvVVRVVVVvVVV',
  '.VVvvVVVVVVVvvVV',
  '.vVvVvVvVvVvVvVv',
  '..v.v.v.v.v.v.v.',
  '................',
  '................',
];

const ART = {
  youngStand: [...YOUNG_HEAD, ...YOUNG_BODY, ...YOUNG_LEGS.stand],
  youngWalk: [...YOUNG_HEAD, ...YOUNG_BODY, ...YOUNG_LEGS.walk],
  youngJump: [...YOUNG_HEAD, ...YOUNG_BODY_UP, ...YOUNG_LEGS.jump],
  // Celebrating at home: both hands up, then waving out to the sides.
  youngCheer: [...withHands(YOUNG_HEAD, [0, 1, 2]), ...YOUNG_BODY_UP, ...YOUNG_LEGS.jump],
  youngWave: [...withHands(YOUNG_HEAD, [4, 5]), ...YOUNG_BODY_UP, ...YOUNG_LEGS.jump],

  elleStand: [...ELLE_HEAD, ...ELLE_BODY, ...ELLE_LEGS.stand],
  elleWalk: [...ELLE_HEAD, ...ELLE_BODY, ...ELLE_LEGS.walk],
  elleJump: [...ELLE_HEAD, ...ELLE_BODY_UP, ...ELLE_LEGS.jump],
  elleCheer: [...withHands(ELLE_HEAD, [1, 2, 3]), ...ELLE_BODY_UP, ...ELLE_LEGS.stand],

  swordSoldier: [...SWORD_TOP, '....aa.aa...', '....aa.aa...', '....OO.OO...', '...OOO.OOO..'],
  swordSoldierWalk: [...SWORD_TOP, '...aa...aa..', '...aa...aa..', '...OO...OO..', '..OOO...OOO.'],
  swordSoldierDown: [
    '............',
    '.aAAa..W....',
    'aARRRRRRAWWW',
    'arrrrrrraaaa',
  ],

  axeSoldier: [...AXE_TOP,
    '..AAA..AAA..',
    '..aaa..aaa..',
    '..AAA..AAA..',
    '..AAA..AAA..',
    '..OOO..OOO..',
    '.OOOO..OOOO.',
  ],
  axeSoldierWalk: [...AXE_TOP,
    '.AAA....AAA.',
    '.aaa....aaa.',
    '.AAA....AAA.',
    '.AAA....AAA.',
    '.OOO....OOO.',
    'OOOO....OOOO',
  ],
  axeSoldierDown: [
    '............',
    '.aAAa.R.OOWW',
    'aAAAARRRRAWW',
    'aarrrrrraaaa',
  ],

  // A clockwork dragonfly: long tail behind, big amber eye in front.
  drone: [
    '..............',
    '..............',
    '..............',
    '..........bBb.',
    '.........bBLLB',
    'bb.bb.bBBBBLLB',
    'bBbBBbBBBBBBBb',
    '.b.bb.bBBBBBb.',
    '.......bbbbb..',
    '.......K.K.K..',
    '......K..K..K.',
    '......K..K..K.',
  ],
  droneDown: [
    '..............',
    '.......bBBb...',
    'b.bb.bBBBBLb..',
    'bbbbbbbbbbbbbb',
  ],
  wingUp: [
    '.FFF...FFF',
    'FFfFF.FFfF',
    '.fFFFfFFf.',
    '....ff....',
  ],
  wingDown: [
    '..........',
    '..........',
    'FFFFFfFFFF',
    '.fff.f.ff.',
  ],

  fireball: [
    '..oo..',
    '.oyyo.',
    'oyWWyo',
    'oyWWyo',
    '.oyyo.',
    '..oo..',
  ],
  fireball2: [
    '.o.o..',
    '.oyyo.',
    'oyWyyo',
    'oyyWyo',
    '.oyyo.',
    '..o.o.',
  ],
  ice: [
    '..II..',
    '.IiiI.',
    'IiWWiI',
    'IiWWiI',
    '.IiiI.',
    '..II..',
  ],
  ice2: [
    'I....I',
    '.IiiI.',
    '.iWWi.',
    '.iWWi.',
    '.IiiI.',
    'I....I',
  ],

  // The Dark King: a crown above a deep hood, with only red eyes inside.
  darkKing: [...KING_HOOD,
    '..VVVVVVVVVVVV..',
    '.VVVVVVVVVVVVVV.',
    '.VVvVVVGGVVVvVV.',
    'aVVvVVVVVVVVvVVa',
    'a.VvVVVVVVVVvV.a',
    '..VvVVVVVVVVvV..',
    ...KING_ROBE,
  ],
  // Casting: one hand stretched out, crackling with shadow magic.
  darkKingCast: [...KING_HOOD,
    '..VVVVVVVVVVVVMM',
    '.VVVVVVVVVVVVVaM',
    '.VVvVVVGGVVVvV..',
    'aVVvVVVVVVVVvV..',
    'a.VvVVVVVVVVvV..',
    '..VvVVVVVVVVvV..',
    ...KING_ROBE,
  ],

  shade: [
    '...QQQQQQ...',
    '..QQQQQQQQ..',
    '.QQNNQQNNQQ.',
    '.QQNNQQNNQQ.',
    '.QQQQQQQQQQ.',
    '.QQQQqqQQQQ.',
    'qQQQQqqQQQQq',
    'qQQQQQQQQQQq',
    '.qQQQQQQQQq.',
    '.qQQQQQQQQq.',
    '..qQQqQQqQq.',
    '..qQ.qQ.qQ..',
    '...q..q..q..',
    '............',
  ],
  shade2: [
    '...QQQQQQ...',
    '..QQQQQQQQ..',
    '.QQNNQQNNQQ.',
    '.QQNNQQNNQQ.',
    '.QQQQQQQQQQ.',
    '.QQQQqqQQQQ.',
    'qQQQQqqQQQQq',
    'qQQQQQQQQQQq',
    '.qQQQQQQQQq.',
    '.qQQQQQQQQq.',
    '.qQQqQQqQQ..',
    '..Qq.Qq.Qq..',
    '..q..q..q...',
    '............',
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

// Each zone's ground uses the same recipe with different colours from the
// desert palette (dark brown #2d1a0c, earth #7c532d, sand #ba9261 and desert
// gold #cbae82): a base, light and dark speckles, small stones (amber
// crystals in the caves), and a top edge of sand, stone or carpet.
const GROUND_THEMES = {
  village: {
    base: '#5e3d22', light: '#6a4628', dark: '#4e321c',
    stone: '#7c532d', stoneLight: '#9a6c3c', top: '#ba9261', topLight: '#cbae82',
  },
  dunes: {
    base: '#7c532d', light: '#8a5f36', dark: '#6a4526',
    stone: '#9a6c3c', stoneLight: '#ba9261', top: '#ba9261', topLight: '#cbae82',
  },
  cave: {
    base: '#2d1a0c', light: '#3a2414', dark: '#22130a',
    stone: '#4a2e18', stoneLight: '#b06a24', top: '#5e3d22', topLight: '#7c532d',
  },
  mountain: {
    base: '#5a3c26', light: '#654530', dark: '#4a311e',
    stone: '#7c532d', stoneLight: '#9a7650', top: '#9a7650', topLight: '#cbae82',
  },
  city: {
    base: '#a07c4e', light: '#ae8a5c', dark: '#8e6c42',
    stone: '#7c532d', stoneLight: '#ba9261', top: '#cbae82', topLight: '#e6d2a8',
  },
  palace: {
    base: '#3a2416', light: '#452c1a', dark: '#2d1a0c',
    stone: '#5a3a22', stoneLight: '#7c532d', top: '#7a1f1a', topLight: '#b8503a',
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
    // A solid strip with uneven drifts hanging below it.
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
export function drawGround(ctx, column, row, x, y, top, zone = 'village') {
  const variant = Math.floor(hash(column, row) * 4);
  const key = `ground-${zone}${variant}${top ? 'top' : ''}`;
  if (!cache.has(key)) cache.set(key, renderGround(variant, top, GROUND_THEMES[zone]));
  ctx.drawImage(cache.get(key), x, y);
}

/** A ledge you can jump up through: wood, a rope bridge, or an iron grate. */
export function drawLedge(ctx, x, y, zone = 'village') {
  if (zone === 'palace') {
    // An iron grate on chains.
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(x, y, TILE, 4);
    ctx.fillStyle = '#8a7460';
    ctx.fillRect(x, y, TILE, 1);
    ctx.fillStyle = '#1a0f06';
    for (let i = 2; i < TILE; i += 4) ctx.fillRect(x + i, y + 1, 2, 2);
    return;
  }
  if (zone === 'mountain') {
    // Rope bridge: planks hanging between two ropes.
    ctx.fillStyle = '#ba9261';
    ctx.fillRect(x, y + 1, TILE, 3);
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(x + 4, y + 1, 1, 3);
    ctx.fillRect(x + 9, y + 1, 1, 3);
    ctx.fillRect(x + 14, y + 1, 1, 3);
    ctx.fillStyle = '#e6d2a8';
    ctx.fillRect(x, y, TILE, 1); // Rope
    return;
  }
  // A palm-wood beam.
  ctx.fillStyle = '#9a6c3c';
  ctx.fillRect(x, y, TILE, 5);
  ctx.fillStyle = '#cbae82';
  ctx.fillRect(x, y, TILE, 1);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x, y + 4, TILE, 1);
  ctx.fillRect(x + 15, y + 1, 1, 3); // Gap between planks
  ctx.fillStyle = '#2d1a0c';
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
 * A lantern on a post: the checkpoint. It glows once you have reached it,
 * because Elle lights it with a spark of fire.
 */
export function drawLamp(ctx, x, y, lit, glass = '#ffb83a') {
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x - 1, y - 28, 2, 28); // Post
  ctx.fillRect(x - 3, y - 2, 6, 2); // Foot
  if (lit) {
    // A soft round glow that fades out towards the edge.
    const glow = ctx.createRadialGradient(x, y - 32, 2, x, y - 32, 22);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.4)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 22, y - 54, 44, 44);
  }
  ctx.fillStyle = '#2d1a0c';
  ctx.fillRect(x - 4, y - 39, 8, 1); // A pointed cap
  ctx.fillRect(x - 5, y - 38, 10, 2);
  ctx.fillRect(x - 4, y - 29, 8, 1); // Base of the glass
  ctx.fillStyle = lit ? glass : '#4a3220';
  ctx.fillRect(x - 3, y - 36, 6, 7); // Glass
  if (lit) {
    ctx.fillStyle = '#fff4dc';
    ctx.fillRect(x - 1, y - 34, 2, 3); // Flame
  }
}

// --- Background ------------------------------------------------------------------

/**
 * The background changes with the zone. Far things scroll slower than near
 * ones ("parallax"), which makes the world feel deep.
 *   village:  night sky, moon, flat-roofed mud-brick houses with lit windows
 *   dunes:    night sky, moon, rock mesas and rolling dunes
 *   cave:     sandstone layers with glinting amber crystals and stalactites
 *   mountain: jagged peaks, and the walled city far away on the horizon
 *   city:     the city's walls, towers and domes
 *   palace:   dark halls with pillars, crimson banners and rising sparks
 * `sunrise` (0 to 1) warms the sky at the end of each level.
 */
export function drawBackground(ctx, view, zone = 'village', time = 0, sunrise = 0) {
  if (zone === 'cave') return drawCaveBackground(ctx, view, time);
  if (zone === 'palace') return drawPalaceBackground(ctx, view, time);
  const { width, height } = CONFIG.screen;

  // Night sky, from deep violet-black down to dark brown at the horizon.
  // At sunrise it turns to desert gold.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mix('#0d0912', '#7c532d', sunrise));
  sky.addColorStop(0.6, mix('#1e1210', '#ba9261', sunrise));
  sky.addColorStop(1, mix('#2d1a0c', '#cbae82', sunrise));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  if (sunrise > 0) drawSun(ctx, sunrise);
  drawStars(ctx, view, 3, 1 - sunrise);
  if (sunrise < 1) drawMoon(ctx, view, 1 - sunrise);

  if (zone === 'mountain') {
    drawPeaks(ctx, view, 0.12, 150, 70, '#3a2414');
    drawCitySkyline(ctx, view, 0.18, 196, '#2d1a0c', time, 0.4); // The city, far away.
    drawPeaks(ctx, view, 0.35, 205, 50, '#22130a');
    return;
  }
  if (zone === 'city') {
    drawCitySkyline(ctx, view, 0.2, 170, '#3a2414', time, 0.7);
    drawCitySkyline(ctx, view, 0.4, 215, '#22130a', time, 1);
    return;
  }
  if (zone === 'village') {
    drawHills(ctx, view, 0.15, 180, 18, '#3a2414');
    drawHouses(ctx, view, 0.3, 205, time);
    drawHills(ctx, view, 0.45, 225, 10, '#1e1108');
    return;
  }
  // The dunes.
  drawMesas(ctx, view, 0.12, 170, '#3a2414');
  drawHills(ctx, view, 0.25, 195, 24, '#2d1a0c');
  drawHills(ctx, view, 0.45, 215, 16, '#1e1108');
}

/** Blend two #rrggbb colours: t = 0 gives a, t = 1 gives b. */
function mix(a, b, t) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const parts = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t));
  return `rgb(${parts.join(',')})`;
}

/** The sun climbing over the horizon at the end of a level. */
function drawSun(ctx, sunrise) {
  const { width, height } = CONFIG.screen;
  const sunY = height + 20 - sunrise * 150;
  ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
  ctx.beginPath();
  ctx.arc(width * 0.7, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe6a8';
  ctx.beginPath();
  ctx.arc(width * 0.7, sunY, 22, 0, Math.PI * 2);
  ctx.fill();
}

/** A pale crescent moon, which barely moves (it is very far away). */
function drawMoon(ctx, view, alpha) {
  const x = Math.round(CONFIG.screen.width * 0.78 - view.x * 0.02);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, 44, 12, 0, Math.PI * 2);
  ctx.clip(); // Only paint inside the full moon...
  ctx.beginPath();
  ctx.rect(x - 12, 32, 24, 24);
  ctx.arc(x + 5, 40, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#f2e6cc';
  ctx.fill('evenodd'); // ...and leave out a second circle, which makes the crescent.
  ctx.restore();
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
      ctx.fillStyle = hash(gx * 3, gy * 7) > 0.7 ? '#fff4dc' : '#ba9261';
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/** Rolling hills or dunes: two sine waves added together. */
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

/** Flat-topped rock mesas, every 160 pixels or so. */
function drawMesas(ctx, view, speed, baseY, color) {
  const { width, height } = CONFIG.screen;
  const shift = view.x * speed;
  ctx.fillStyle = color;
  for (let i = Math.floor(shift / 160) - 1; i < (shift + width) / 160 + 1; i++) {
    const x = Math.round(i * 160 + hash(i, 1) * 60 - shift);
    const wide = 50 + Math.floor(hash(i, 2) * 50);
    const top = Math.round(baseY - view.y * speed * 0.5 - 20 - hash(i, 3) * 30);
    // Steps on each side make the cliffs look worn.
    ctx.fillRect(x, top, wide, height - top);
    ctx.fillRect(x - 6, top + 10, wide + 12, height - top);
    ctx.fillRect(x - 12, top + 24, wide + 24, height - top);
  }
}

/** Jagged mountain peaks: a zig-zag line. */
function drawPeaks(ctx, view, speed, baseY, size, color) {
  const { width, height } = CONFIG.screen;
  const shift = view.x * speed;
  ctx.fillStyle = color;
  for (let x = 0; x < width; x += 2) {
    const wx = x + shift;
    const segment = Math.floor(wx / 40);
    const along = (wx % 40) / 40; // 0 to 1 across this slope
    const a = hash(segment, 7) * size;
    const b = hash(segment + 1, 7) * size;
    const top = baseY - view.y * speed * 0.5 - (a + (b - a) * along);
    ctx.fillRect(x, Math.round(top), 2, height);
  }
}

/** Walls, square towers and round domes, with a few lit windows. */
function drawCitySkyline(ctx, view, speed, baseY, color, time, windows) {
  const { width, height } = CONFIG.screen;
  const shift = view.x * speed;
  const ground = Math.round(baseY - view.y * speed * 0.5);
  ctx.fillStyle = color;
  ctx.fillRect(0, ground - 14, width, height); // The long city wall
  for (let x = -((shift) % 12); x < width; x += 12) ctx.fillRect(Math.round(x), ground - 18, 6, 4); // Battlements
  for (let i = Math.floor(shift / 70) - 1; i < (shift + width) / 70 + 1; i++) {
    const x = Math.round(i * 70 + hash(i, 4) * 30 - shift);
    const tall = 20 + Math.floor(hash(i, 5) * 30);
    ctx.fillStyle = color;
    ctx.fillRect(x, ground - 14 - tall, 18, tall);
    if (hash(i, 6) > 0.5) {
      // A dome with a little spike on top.
      ctx.beginPath();
      ctx.arc(x + 9, ground - 14 - tall, 9, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(x + 8, ground - 14 - tall - 14, 2, 6);
    } else {
      for (let b = 0; b < 18; b += 6) ctx.fillRect(x + b, ground - 18 - tall, 4, 4);
    }
    if (hash(5, i) > 0.3) {
      const flicker = 0.5 + 0.3 * Math.sin(time * 4 + i);
      ctx.fillStyle = `rgba(255, 184, 58, ${flicker * windows})`;
      ctx.fillRect(x + 7, ground - 6 - tall, 3, 5);
    }
  }
}

/** Mud-brick village houses with flat roofs, and warm lamplight in the windows. */
function drawHouses(ctx, view, speed, baseY, time) {
  const { width, height } = CONFIG.screen;
  const shift = view.x * speed;
  for (let i = Math.floor(shift / 90) - 1; i < (shift + width) / 90 + 1; i++) {
    const x = Math.round(i * 90 + hash(i, 1) * 40 - shift);
    const wide = 34 + Math.floor(hash(i, 2) * 24);
    const tall = 22 + Math.floor(hash(i, 3) * 20);
    const top = Math.round(baseY - view.y * speed * 0.5 - tall);
    ctx.fillStyle = '#2d1a0c';
    ctx.fillRect(x, top, wide, height - top);
    ctx.fillRect(x + 4, top - 3, 3, 3); // Roof beams sticking out
    ctx.fillRect(x + wide - 8, top - 3, 3, 3);
    const flicker = 0.7 + 0.2 * Math.sin(time * 3 + i * 2);
    ctx.fillStyle = `rgba(255, 184, 58, ${flicker})`;
    ctx.fillRect(x + 8, top + 8, 5, 6);
    if (wide > 44) ctx.fillRect(x + wide - 14, top + 8, 5, 6);
  }
}

/** Inside a sandstone cave: layered rock, glinting amber crystals, stalactites. */
function drawCaveBackground(ctx, view, time) {
  const { width, height } = CONFIG.screen;
  ctx.fillStyle = '#1a0f06';
  ctx.fillRect(0, 0, width, height);

  // Wavy bands of darker and lighter sandstone.
  const far = view.x * 0.15;
  for (let band = 0; band < 6; band++) {
    ctx.fillStyle = band % 2 === 0 ? '#22140a' : '#1d1108';
    for (let x = 0; x < width; x += 2) {
      const top = 30 + band * 40 + Math.sin((x + far) / 50 + band) * 6 - view.y * 0.1;
      ctx.fillRect(x, Math.round(top), 2, 20);
    }
  }

  // Crystals that twinkle at different times.
  const shift = view.x * 0.25;
  for (let i = Math.floor(shift / 48) - 1; i < (shift + width) / 48 + 1; i++) {
    const x = Math.round(i * 48 + hash(i, 3) * 40 - shift);
    const y = Math.round(60 + hash(3, i) * 150 - view.y * 0.15);
    const twinkle = 0.3 + 0.3 * Math.sin(time * 2 + i);
    ctx.fillStyle = `rgba(230, 150, 50, ${twinkle})`;
    ctx.fillRect(x, y, 2, 5);
    ctx.fillRect(x + 3, y + 2, 2, 3);
    ctx.fillStyle = `rgba(255, 220, 140, ${twinkle})`;
    ctx.fillRect(x, y, 1, 2);
  }

  // Stalactites hanging from the top, a little nearer.
  const near = view.x * 0.45;
  ctx.fillStyle = '#2d1a0c';
  for (let i = Math.floor(near / 30) - 1; i < (near + width) / 30 + 1; i++) {
    const x = Math.round(i * 30 + hash(i, 4) * 12 - near);
    const long = 14 + Math.floor(hash(4, i) * 30);
    for (let step = 0; step < long; step += 3) {
      const w = Math.max(1, 8 - Math.floor((step / long) * 8));
      ctx.fillRect(x + (8 - w) / 2, step, w, 3);
    }
  }
}

/** Inside the Dark King's palace: tall pillars, crimson banners, rising sparks. */
function drawPalaceBackground(ctx, view, time) {
  const { width, height } = CONFIG.screen;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#120806');
  sky.addColorStop(1, '#3a1a10');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Pillars with banners in the Dark King's crimson.
  const shift = view.x * 0.3;
  for (let i = Math.floor(shift / 80) - 1; i < (shift + width) / 80 + 1; i++) {
    const x = Math.round(i * 80 - shift);
    ctx.fillStyle = '#22130a';
    ctx.fillRect(x, 0, 16, height);
    ctx.fillStyle = '#2d1a0c';
    ctx.fillRect(x - 3, 30, 22, 4); // Capital
    const sway = Math.round(Math.sin(time * 1.5 + i) * 1);
    ctx.fillStyle = '#641712';
    ctx.fillRect(x + 22 + sway, 40, 14, 50);
    ctx.fillStyle = '#9c2a22';
    ctx.fillRect(x + 22 + sway, 40, 14, 3);
    ctx.fillRect(x + 27 + sway, 56, 4, 12); // An emblem
    // A torch on every pillar.
    const flicker = 0.6 + 0.3 * Math.sin(time * 6 + i * 3);
    ctx.fillStyle = `rgba(255, 150, 60, ${flicker})`;
    ctx.fillRect(x + 5, 104, 6, 6);
  }

  // Sparks drifting up from the fire pits below.
  for (let i = 0; i < 24; i++) {
    const rise = (time * (12 + hash(i, 2) * 10) + hash(2, i) * height) % height;
    const x = Math.round((hash(i, 6) * width + Math.sin(time + i) * 6 - view.x * 0.5) % width + width) % width;
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(hash(i, 8) * 80)}, 60, ${0.7 - rise / height * 0.6})`;
    ctx.fillRect(x, Math.round(height - rise), 1, 2);
  }
}

/** A fire pit. The top row gets a bright, wavy surface. */
export function drawLava(ctx, column, x, y, top, time) {
  const surface = top ? 3 : 0; // Pits are a little below the floor around them.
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
 * One tile of a fire geyser. Erupting: a roaring column of fire from floor to
 * ceiling. Quiet: only a small vent on the floor that glows.
 */
export function drawGeyser(ctx, column, x, y, erupting, bottom, time) {
  if (!erupting) {
    if (!bottom) return;
    ctx.fillStyle = '#2d1a0c';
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
    // Bright flames racing upwards.
    const rise = Math.floor((time * 90 + i * 23 + y) % TILE);
    const sway = Math.round(Math.sin(time * 8 + i + y) * 2);
    ctx.fillStyle = i % 2 === 0 ? '#ff6a2a' : '#ffd36b';
    ctx.fillRect(x + 4 + (i % 2) * 5 + sway, y + TILE - rise, 3, 3);
  }
}

/**
 * Elle's home at the end of the tutorial: a mud-brick house with a flat roof
 * and a small dome. `doorX` is the middle of the door and `groundY` is the
 * ground it stands on. The door opens and glows once Elle arrives.
 */
export function drawHouse(ctx, doorX, groundY, time, arrived) {
  const left = doorX - 36;
  const wallTop = groundY - 36;

  // The dome, on the right of the roof.
  ctx.fillStyle = '#ba9261';
  ctx.beginPath();
  ctx.arc(left + 52, wallTop, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#cbae82';
  ctx.fillRect(left + 46, wallTop - 10, 3, 4); // Shine

  // Walls: plastered mud brick, lighter at the top.
  ctx.fillStyle = '#9a6c3c';
  ctx.fillRect(left, wallTop, 72, 36);
  ctx.fillStyle = '#ba9261';
  ctx.fillRect(left, wallTop, 72, 4); // Roof edge
  ctx.fillStyle = '#7c532d';
  for (let i = 0; i < 6; i++) ctx.fillRect(left + 6 + i * 12, wallTop + 4, 3, 3); // Beam ends
  for (let i = 0; i < 8; i++) {
    // A few bricks showing where the plaster has worn away.
    ctx.fillRect(left + 4 + Math.floor(hash(i, 1) * 60), wallTop + 10 + Math.floor(hash(1, i) * 22), 5, 2);
  }

  // A round-topped window with warm light inside.
  ctx.fillStyle = '#2d1a0c';
  ctx.fillRect(left + 48, wallTop + 12, 12, 12);
  ctx.fillStyle = '#ffb83a';
  ctx.fillRect(left + 50, wallTop + 15, 8, 8);
  ctx.fillRect(left + 51, wallTop + 14, 6, 1);

  // Door: open and glowing once Elle has arrived.
  ctx.fillStyle = '#2d1a0c';
  ctx.fillRect(doorX - 9, groundY - 24, 18, 24);
  ctx.fillRect(doorX - 7, groundY - 26, 14, 2); // Arched top
  ctx.fillStyle = arrived ? '#ffd890' : '#5a3a1e';
  ctx.fillRect(doorX - 7, groundY - 22, 14, 22);
  if (!arrived) {
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(doorX - 1, groundY - 22, 1, 22); // Planks
    ctx.fillStyle = '#cbae82';
    ctx.fillRect(doorX + 4, groundY - 12, 2, 2); // Handle
  } else {
    const glow = ctx.createRadialGradient(doorX, groundY - 10, 4, doorX, groundY - 10, 30);
    glow.addColorStop(0, 'rgba(255, 216, 144, 0.4)');
    glow.addColorStop(1, 'rgba(255, 216, 144, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(doorX - 30, groundY - 40, 60, 40);
  }
}

/**
 * The great gate of the walled city: two towers and a pointed arch, with the
 * city wall running on to the right. `x` is the middle of the arch. The doors
 * swing open, and light pours out, once Elle arrives.
 */
export function drawCityGate(ctx, x, groundY, time, open) {
  const top = groundY - 80;
  // The wall behind, running off to the right.
  ctx.fillStyle = '#a07c4e';
  ctx.fillRect(x, top + 16, 220, 64);
  ctx.fillStyle = '#ba9261';
  for (let b = 0; b < 220; b += 12) ctx.fillRect(x + b, top + 10, 7, 6); // Battlements

  // Two towers on either side of the arch.
  for (const towerX of [x - 34, x + 16]) {
    ctx.fillStyle = '#ba9261';
    ctx.fillRect(towerX, top, 18, 80);
    ctx.fillStyle = '#cbae82';
    ctx.fillRect(towerX, top, 18, 3);
    for (let b = 0; b < 18; b += 6) ctx.fillRect(towerX + b, top - 5, 4, 5);
    ctx.fillStyle = '#7c532d';
    ctx.fillRect(towerX + 7, top + 16, 4, 9); // Arrow slit
    // A torch on each tower.
    const flicker = Math.floor(time * 8 + towerX) % 2;
    ctx.fillStyle = '#ff7a2f';
    ctx.fillRect(towerX + 7, top + 34 - flicker, 4, 4 + flicker);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(towerX + 8, top + 35, 2, 2);
  }

  // The arch between the towers.
  ctx.fillStyle = '#ba9261';
  ctx.fillRect(x - 16, top + 16, 32, 20);
  ctx.fillStyle = '#2d1a0c';
  ctx.fillRect(x - 12, groundY - 40, 24, 40);
  ctx.fillRect(x - 8, groundY - 46, 16, 6); // Pointed top
  ctx.fillRect(x - 4, groundY - 50, 8, 4);
  if (open) {
    const glow = ctx.createRadialGradient(x, groundY - 20, 4, x, groundY - 20, 40);
    glow.addColorStop(0, 'rgba(255, 230, 168, 0.6)');
    glow.addColorStop(1, 'rgba(255, 230, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 40, groundY - 60, 80, 60);
    ctx.fillStyle = '#ffe6a8';
    ctx.fillRect(x - 10, groundY - 38, 20, 38);
  } else {
    // Two wooden doors with iron studs.
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(x - 10, groundY - 38, 20, 38);
    ctx.fillStyle = '#2d1a0c';
    ctx.fillRect(x, groundY - 38, 1, 38);
    ctx.fillStyle = '#a8a49a';
    for (let y = groundY - 32; y < groundY - 4; y += 8) {
      ctx.fillRect(x - 6, y, 2, 2);
      ctx.fillRect(x + 4, y, 2, 2);
    }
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
