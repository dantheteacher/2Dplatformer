// level1.js - Level 1: The Walled City. Elle crosses the desert to
// reach the walled city, where the Dark King rules. Elemental magic is
// against the law, so she travels by night, through the caves and over the
// mountains. She knows all her powers now: fireball, ice ball and the double
// jump. Three zones, 450 columns in all:
//
//   The Dunes       columns   0-139   sword soldiers, axe soldiers, pits, ledges
//   Sandstone Caves columns 140-309   low ceilings, axe-soldier tunnels, gate fights
//   Mountain Pass   columns 310-449   bridges over a deep canyon, up to the city gate
//
// 20 embers are hidden along the way. The map symbols are explained at the
// top of level.js. Rows are aligned to the bottom; the last rows are ground.

const GROUND = '#'.repeat(30); // Long enough for any section; trimmed to width.
const ground = (width, rows = 3) => Array(rows).fill(GROUND.slice(0, width));
const pillars = (text, rows) => Array(rows).fill(text);

export const LEVEL1 = {
  name: 'Level 1: The Walled City',
  goal: 'gate',
  endStory: 'gate',
  powers: ['doubleJump', 'ice'], // Elle learned these in the tutorial.
  sections: [
    // ---- The Dunes -----------------------------------------------------
    {
      zone: 'dunes',
      story: 'start',
      width: 24,
      rows: [
        '...........e............',
        '..........###...........',
        '........................',
        '..S.................s...',
        ...ground(24),
      ],
    },
    {
      zone: 'dunes',
      width: 24,
      rows: [
        '........e..........e....',
        '.C............a.........',
        '#######...#########..###',
        '#######...#########..###',
        '#######...#########..###',
      ],
    },
    {
      zone: 'dunes',
      width: 26,
      rows: [
        '..........e...............',
        '.........====.............',
        '..................s.......',
        '................######....',
        '....====........######....',
        '................######....',
        '.C..............######....',
        ...ground(26),
      ],
    },
    {
      zone: 'dunes',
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
      zone: 'dunes',
      width: 24,
      rows: [
        '..........e.............',
        '........................',
        '.C.....s.....h...s...G..',
        ...ground(24),
      ],
    },
    {
      zone: 'dunes',
      width: 20,
      rows: [
        '.........e..........',
        '....................',
        '.C........a.........',
        ...ground(20),
      ],
    },

    // ---- Sandstone Caves --------------------------------------------------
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
      // A low tunnel: the axe soldiers must be burned.
      zone: 'cave',
      ceiling: 8,
      width: 26,
      rows: [
        ...pillars('......##############......', 7),
        '..........................',
        '.C.....e.....a.....a......',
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
      // A gate that opens once the axe soldier and the sword soldier fall.
      zone: 'cave',
      ceiling: 8,
      width: 26,
      rows: [
        '.......................e..',
        '.C........a......s...G....',
        ...ground(26),
      ],
    },
    {
      // Ride the lift up the cliff.
      zone: 'cave',
      ceiling: 8,
      width: 24,
      rows: [
        '..............s....e....',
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
        '.C......f......s........',
        '####.........###########',
        '####.........###########',
        '####.........###########',
      ],
    },
    {
      // Stairs up and out of the cave, towards the mountains.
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

    // ---- Mountain Pass --------------------------------------------------
    // Rock pillars rise from a deep canyon; '=' rope bridges cross the gaps.
    {
      zone: 'mountain',
      story: 'mountain',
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
      zone: 'mountain',
      width: 24,
      rows: [
        '.........e..............',
        '........................',
        '.C.........f............',
        '##====.......====#######',
        ...pillars('##...............#######', 6),
      ],
    },
    {
      zone: 'mountain',
      width: 26,
      rows: [
        '............e.............',
        '..........................',
        '..........................',
        '.C.....................s..',
        ...pillars('#####................#####', 7),
      ],
      platforms: [
        { from: { column: 5, up: 6 }, to: { column: 11, up: 6 }, tiles: 3, period: 5 },
        { from: { column: 12, up: 6 }, to: { column: 18, up: 6 }, tiles: 3, period: 5 },
      ],
    },
    {
      zone: 'mountain',
      width: 22,
      rows: [
        '....e.................',
        '......................',
        '.C.........a..........',
        '######==========######',
        ...pillars('######..........######', 6),
      ],
    },
    {
      // The last lift, up to the top of the pass.
      zone: 'mountain',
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
      // The top of the pass: the gate of the walled city.
      zone: 'mountain',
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

// What the characters say. The last beat plays at the city gate.
export const LEVEL1_STORY = {
  start: [
    { speaker: 'Elle', text: 'In this kingdom, elemental magic is against the law. The Dark King made it so.' },
    { speaker: 'Elle', text: 'He hunts anyone born with fire or frost in their hands. People like me.' },
    { speaker: 'Elle', text: 'To save the kingdom, I must reach the walled city, and face him.' },
    { speaker: 'Elle', text: 'And I will gather every ember I find. Each one is a spark of the old magic.' },
  ],
  cave: [
    { speaker: 'Carved on the wall', text: 'Here hid the last of the mages, when the Dark King took the throne.' },
    { speaker: 'Carved on the wall', text: 'Steel cannot stop fire. Frost holds what fire cannot reach.' },
  ],
  mountain: [
    { speaker: 'Elle', text: 'The mountain pass. Beyond it, the walls of the city.' },
    { speaker: 'Elle', text: 'Dragonfly drones! His clockwork spies. They must not see me.' },
  ],
  gate: [
    { speaker: 'Elle', text: 'The walled city. Somewhere inside, the Dark King sits on a stolen throne.' },
    { speaker: 'Elle', text: 'They say magic is a crime. Then I will be the crime that ends his reign.' },
  ],
};
