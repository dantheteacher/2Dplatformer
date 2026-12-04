// bonus.js - the bonus level, unlocked by finding all 20 embers.
//
// The sun is up, and teacher Oda walks Pim home. You play as Oda, who has
// every spell: fireball (E), slow time (W), a double jump, and ice blast (F).
// Pim tags along behind her. The way home runs backwards through the zones:
//
//   Sky Bridge     sections 1-3    learn the double jump and the ice blast
//   Crystal Cave   sections 4-5    the first wraiths
//   Dead Forest    sections 6-7    a gate fight, wraiths over a pit
//   Lich's castle  sections 8-10   lava, then the Lich in its hall between
//                                  two lava geysers
//   Home           section 11      the cabin
//
// `strength: 2` doubles every enemy's health. The map symbols are explained
// at the top of level.js.

const GROUND = '#'.repeat(40);
const ground = (width, rows = 3) => Array(rows).fill(GROUND.slice(0, width));
const pillars = (text, rows) => Array(rows).fill(text);

export const BONUS = {
  name: "Oda's Way Home",
  goal: 'cabin',
  endStory: 'home',
  hero: 'oda',
  follower: true, // Pim walks behind Oda.
  strength: 2,
  sections: [
    // ---- Sky Bridge -----------------------------------------------------
    {
      zone: 'sky',
      story: 'bonusStart',
      label: '1. Too high? Press jump again in mid-air',
      width: 24,
      rows: [
        '........................',
        '..............######....',
        '..............######....',
        '..............######....',
        '..............######....',
        '..S...........######....',
        ...ground(24),
      ],
    },
    {
      // Too wide even for a double jump: freeze the pig (F) and stand on it,
      // or bounce off it.
      zone: 'sky',
      label: '2. F: ice blast. Frozen enemies are safe to stand on',
      width: 28,
      rows: [
        '............................',
        '............................',
        '.............b..............',
        '............................',
        '............................',
        '.C..........................',
        '######................######',
        '######................######',
        '######................######',
      ],
    },
    {
      zone: 'sky',
      width: 24,
      rows: [
        '........................',
        '..............h.........',
        '.C.......k..............',
        '######==========########',
        ...pillars('######..........########', 4),
      ],
    },

    // ---- Crystal Cave ---------------------------------------------------
    {
      zone: 'cave',
      story: 'bonusCave',
      ceiling: 7,
      width: 26,
      rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '.C........z..........w....',
        ...ground(26),
      ],
    },
    {
      zone: 'cave',
      ceiling: 6,
      width: 24,
      rows: [
        '........................',
        '........................',
        '...............#########',
        '...............#########',
        '...............#########',
        '...............#########',
        '.......#####...#########',
        '.......#####...#########',
        '.C...k.#####...#########',
        ...ground(24),
      ],
    },

    // ---- Dead Forest ----------------------------------------------------
    {
      // Two ways on: through the tunnel past the zombie (four fireballs),
      // or over the roof past the skeleton (double jump up, two stomps).
      zone: 'forest',
      width: 26,
      rows: [
        '..........................',
        '..............k...........',
        '.........###############..',
        '.........###############..',
        '..........................',
        '.C............z...........',
        ...ground(26),
      ],
    },
    {
      zone: 'forest',
      width: 26,
      rows: [
        '..........................',
        '..........w...............',
        '..........................',
        '..........................',
        '.C..................w.....',
        '#####................#####',
        '#####................#####',
        '#####................#####',
      ],
      platforms: [
        { from: { column: 6, up: 3 }, to: { column: 15, up: 3 }, tiles: 3, period: 6 },
      ],
    },

    // ---- The Lich's castle ----------------------------------------------
    {
      zone: 'castle',
      story: 'castle',
      width: 26,
      rows: [
        '..........................',
        '.........===.....===......',
        '..........................',
        '..........................',
        '.C...........k............',
        ...pillars('#####~~~~~~~#####~~~~~~###', 3),
      ],
    },
    {
      zone: 'castle',
      ceiling: 7,
      width: 24,
      rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '.C.....z..w.............',
        ...pillars('############~~~~########', 3),
      ],
    },
    {
      // The Lich's hall: a solid floor, no pits. When the Lich wakes, a lava
      // geyser erupts behind you ({), and another blocks the way out (}),
      // until the Lich is beaten.
      zone: 'castle',
      story: 'lich',
      ceiling: 6,
      width: 32,
      lichAnchors: [6, 17, 27],
      rows: [
        '................................',
        '................................',
        '.....====...............====....',
        '................................',
        '................................',
        '.C.{..........m..L.........m..}.',
        ...ground(32),
      ],
    },

    // ---- Home -----------------------------------------------------------
    {
      zone: 'forest',
      width: 22,
      rows: [
        '......................',
        '..........F...........',
        ...ground(22),
      ],
    },
  ],
};

export const BONUS_STORY = {
  bonusStart: [
    { speaker: 'Oda', text: 'Pim, you found all twenty embers! Every lamp will burn bright tonight.' },
    { speaker: 'Pim', text: 'Can we go home now? I am tired, and I still have half your lunch.' },
    { speaker: 'Oda', text: 'Then I will lead the way. An old lamplighter knows a trick or two.' },
    { speaker: 'Oda', text: 'I can jump twice, and my ice blast (F) freezes things solid.' },
  ],
  bonusCave: [
    { speaker: 'Pim', text: 'Teacher, that ghost is floating straight through the rock!' },
    { speaker: 'Oda', text: 'A wraith. Walls mean nothing to it, but fire does. And ice holds it still.' },
  ],
  castle: [
    { speaker: 'Pim', text: 'Wait... that castle was not here this morning!' },
    { speaker: 'Oda', text: 'It is built right over our cabin. Only one creature builds that fast: a Lich.' },
    { speaker: 'Oda', text: 'Stay behind me. Fire hurts it, but freeze it first and a stomp hurts it far more.' },
  ],
  lich: [
    { speaker: 'The Lich', text: 'The Lamplighter. I have waited a long time for your light to go out.' },
    { speaker: 'Oda', text: 'You are standing on my doorstep. Move.' },
    { speaker: 'The Lich', text: 'Then come closer, and let your embers feed my orbs!' },
  ],
  home: [
    { speaker: 'Pim', text: 'We are home! And the cabin is still standing.' },
    { speaker: 'Oda', text: 'Thanks to you, Pim. Now, about my lunch...' },
    { speaker: 'Pim', text: '...I may have eaten the rest of it.' },
  ],
};
