// journey.js - the real level: Pim follows teacher Oda, who went to wake the
// sun and forgot her lunch. Three zones, 450 columns in all:
//
//   Dead Forest   columns   0-139   skeletons, zombies, pits and ledges
//   Crystal Cave  columns 140-309   low ceilings, zombie tunnels, a timed gate
//   Sky Bridge    columns 310-449   bridges over a bottomless drop, up to Oda
//
// 20 embers are hidden along the way. The map symbols are explained at the
// top of level.js. Rows are aligned to the bottom; the last rows are ground.

const GROUND = '#'.repeat(30); // Long enough for any section; trimmed to width.
const ground = (width, rows = 3) => Array(rows).fill(GROUND.slice(0, width));
const pillars = (text, rows) => Array(rows).fill(text);

export const JOURNEY = {
  name: 'The Journey',
  goal: 'oda',
  sections: [
    // ---- Dead Forest ----------------------------------------------------
    {
      zone: 'forest',
      story: 'forest',
      width: 24,
      rows: [
        '...........e............',
        '..........###...........',
        '........................',
        '..S.................k...',
        ...ground(24),
      ],
    },
    {
      zone: 'forest',
      width: 24,
      rows: [
        '........e..........e....',
        '.C............z.........',
        '#######...#########..###',
        '#######...#########..###',
        '#######...#########..###',
      ],
    },
    {
      zone: 'forest',
      width: 26,
      rows: [
        '..........e...............',
        '.........====.............',
        '..................k.......',
        '................######....',
        '....====........######....',
        '................######....',
        '.C..............######....',
        ...ground(26),
      ],
    },
    {
      zone: 'forest',
      width: 22,
      rows: [
        '..........e...........',
        '......................',
        '......................',
        '.C....................',
        '#####............#####',
        '#####............#####',
        '#####............#####',
      ],
      platforms: [
        { from: { column: 5, up: 2 }, to: { column: 14, up: 2 }, tiles: 3, period: 6 },
      ],
    },
    {
      // A gate that opens when every enemy here is defeated.
      zone: 'forest',
      width: 24,
      rows: [
        '..........e.............',
        '........................',
        '.C.....k.....h...k...G..',
        ...ground(24),
      ],
    },
    {
      zone: 'forest',
      width: 20,
      rows: [
        '.........e..........',
        '....................',
        '.C........z.........',
        ...ground(20),
      ],
    },

    // ---- Crystal Cave -----------------------------------------------------
    {
      zone: 'cave',
      story: 'cave',
      ceiling: 8,
      width: 24,
      rows: [
        '............e...........',
        '........................',
        '.C......................',
        ...ground(24),
      ],
    },
    {
      // A low tunnel: the zombies must be burned.
      zone: 'cave',
      ceiling: 8,
      width: 26,
      rows: [
        ...pillars('......##############......', 7),
        '..........................',
        '.C.....e.....z.....z......',
        ...ground(26),
      ],
    },
    {
      zone: 'cave',
      ceiling: 8,
      width: 24,
      rows: [
        '...............e........',
        '........................',
        '........................',
        '........===...===.......',
        '........................',
        '.C......................',
        '######............######',
        '######............######',
        '######............######',
      ],
    },
    {
      // Step on the plate, hold Q, and run before the gate shuts.
      zone: 'cave',
      ceiling: 8,
      width: 26,
      rows: [
        '.......................e..',
        '.C..P...............T.....',
        ...ground(26),
      ],
    },
    {
      // Ride the lift up the cliff.
      zone: 'cave',
      ceiling: 8,
      width: 24,
      rows: [
        '..............k....e....',
        ...pillars('............############', 5),
        '.C..........############',
        ...ground(24),
      ],
      platforms: [
        { from: { column: 9, up: 2 }, to: { column: 9, up: 8 }, tiles: 3, period: 6 },
      ],
    },
    {
      zone: 'cave',
      ceiling: 8,
      width: 24,
      rows: [
        '........e...............',
        '........................',
        '.C......b......k........',
        '####.........###########',
        '####.........###########',
        '####.........###########',
      ],
    },
    {
      // Stairs up and out of the cave, towards the sky.
      zone: 'cave',
      ceiling: 8,
      width: 22,
      rows: [
        '..................e...',
        '...............#######',
        '...........###########',
        '.......###############',
        '.C.###################',
        ...ground(22),
      ],
    },

    // ---- Sky Bridge -----------------------------------------------------
    // Stone pillars rise from far below; '=' planks bridge the gaps.
    {
      zone: 'sky',
      story: 'sky',
      width: 24,
      rows: [
        '..........e.............',
        '........................',
        '.C............h.........',
        '########==============##',
        ...pillars('########..............##', 6),
      ],
    },
    {
      zone: 'sky',
      width: 24,
      rows: [
        '.........e..............',
        '........................',
        '.C.........b............',
        '##====.......====#######',
        ...pillars('##...............#######', 6),
      ],
    },
    {
      zone: 'sky',
      width: 26,
      rows: [
        '............e.............',
        '..........................',
        '..........................',
        '.C.....................k..',
        ...pillars('#####................#####', 7),
      ],
      platforms: [
        { from: { column: 5, up: 6 }, to: { column: 11, up: 6 }, tiles: 3, period: 5 },
        { from: { column: 12, up: 6 }, to: { column: 18, up: 6 }, tiles: 3, period: 5 },
      ],
    },
    {
      zone: 'sky',
      width: 22,
      rows: [
        '....e.................',
        '......................',
        '.C.........z..........',
        '######==========######',
        ...pillars('######..........######', 6),
      ],
    },
    {
      // The last lift, up to the summit.
      zone: 'sky',
      width: 24,
      rows: [
        '..........e.....h.......',
        ...pillars('.......#################', 5),
        '.C.....#################',
        ...pillars('####...#################', 7),
      ],
      platforms: [
        { from: { column: 4, up: 6 }, to: { column: 4, up: 12 }, tiles: 3, period: 6 },
      ],
    },
    {
      // The summit, where Oda waits for the sun.
      zone: 'sky',
      story: null,
      width: 20,
      rows: [
        '.....e..............',
        '....................',
        '.C.......F..........',
        ...ground(20, 13),
      ],
    },
  ],
};

// What the characters say. The final beat plays when Pim reaches Oda.
export const STORY = {
  forest: [
    { speaker: 'Pim', text: 'Teacher Oda left before dawn to wake the sun...' },
    { speaker: 'Pim', text: '...and she forgot her lunch. Again. I had better catch up with her!' },
    { speaker: 'Pim', text: 'I will collect any embers I find. Oda says they keep the lamps burning.' },
  ],
  cave: [
    { speaker: 'Note from Oda', text: 'Pim, if you followed me: the crystals hum when time slows down.' },
    { speaker: 'Note from Oda', text: 'Mind the zombies. They hate fire. P.S. Did I leave my lunch?' },
  ],
  sky: [
    { speaker: 'Pim', text: 'The Sky Bridge! I can see a lantern swinging at the very top.' },
    { speaker: 'Oda', text: '(far away) Pim? Is that... my lunch I smell?' },
  ],
  oda: [
    { speaker: 'Oda', text: 'Pim! You climbed all this way, past the forest and the cave?' },
    { speaker: 'Pim', text: 'You forgot your lunch. Again.' },
    { speaker: 'Oda', text: 'Ha! Then sit with me. We will eat, and wake the sun together.' },
  ],
};
