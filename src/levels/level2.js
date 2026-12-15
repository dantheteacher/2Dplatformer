// level2.js - Level 2: The Dark King. Elle is inside the walled city. She
// crosses the rooftops, the tunnels under the streets and the palace, to the
// throne hall where the Dark King waits. Only all of her powers together can
// beat him: fireball (E), slow time (W), ice ball (F) and the double jump.
//
//   Rooftops       section 1      soldiers and a drone on the rooftops
//   Undercity      sections 2-3   tunnels under the city: the first shades
//   City streets   sections 4-5   a choice of paths, shades over a pit
//   The palace     sections 6-8   fire pits, then the Dark King's throne hall
//                                 between two fire geysers
//   Freedom        section 9      the palace gate, open at last
//
// `strength: 2` doubles every enemy's health. The map symbols are explained
// at the top of level.js.

const GROUND = '#'.repeat(40);
const ground = (width, rows = 3) => Array(rows).fill(GROUND.slice(0, width));
const pillars = (text, rows) => Array(rows).fill(text);

export const LEVEL2 = {
  name: 'Level 2: The Dark King',
  goal: 'gate',
  endStory: 'freedom',
  hero: 'elle',
  strength: 2,
  sections: [
    // ---- Rooftops of the walled city -------------------------------
    {
      zone: 'city',
      story: 'city',
      width: 24,
      rows: [
        '........................',
        '..............h.........',
        '.S.......s..............',
        '######==========########',
        ...pillars('######..........########', 4),
      ],
    },

    // ---- Undercity ------------------------------------------------------
    {
      zone: 'cave',
      story: 'undercity',
      ceiling: 7,
      width: 26,
      rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '.C........a..........w....',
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
        '.C...s.#####...#########',
        ...ground(24),
      ],
    },

    // ---- City streets ---------------------------------------------------
    {
      // Two ways on: through the arcade past the axe soldier (four fireballs),
      // or over the roof past the sword soldier (double jump up, two stomps).
      zone: 'city',
      width: 26,
      rows: [
        '..........................',
        '..............s...........',
        '.........###############..',
        '.........###############..',
        '..........................',
        '.C............a...........',
        ...ground(26),
      ],
    },
    {
      zone: 'city',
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

    // ---- The palace -----------------------------------------------------
    {
      zone: 'palace',
      story: 'palace',
      width: 26,
      rows: [
        '..........................',
        '.........===.....===......',
        '..........................',
        '..........................',
        '.C...........s............',
        ...pillars('#####~~~~~~~#####~~~~~~###', 3),
      ],
    },
    {
      zone: 'palace',
      ceiling: 7,
      width: 24,
      rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '.C.....a..w.............',
        ...pillars('############~~~~########', 3),
      ],
    },
    {
      // The throne hall: a solid floor, no pits. When the Dark King wakes, a
      // fire geyser erupts behind you ({), and another blocks the way out (}),
      // until he is beaten.
      zone: 'palace',
      story: 'king',
      ceiling: 6,
      width: 32,
      kingAnchors: [6, 17, 27],
      rows: [
        '................................',
        '................................',
        '.....====...............====....',
        '................................',
        '................................',
        '.C.{..........g..K.........g..}.',
        ...ground(32),
      ],
    },

    // ---- Freedom --------------------------------------------------------
    {
      zone: 'city',
      width: 22,
      rows: [
        '......................',
        '..........F...........',
        ...ground(22),
      ],
    },
  ],
};

export const LEVEL2_STORY = {
  city: [
    { speaker: 'Elle', text: 'Inside the walls at last. The streets are full of his soldiers.' },
    { speaker: 'Elle', text: 'In here they wear heavier armour. It will take two hits to stop each one.' },
  ],
  undercity: [
    { speaker: 'Elle', text: 'The old tunnels under the city... and something is moving in the dark.' },
    { speaker: 'Elle', text: 'Shades. The Dark King\'s shadows. Walls mean nothing to them, but fire does.' },
  ],
  palace: [
    { speaker: 'Elle', text: 'The palace. Fire pits, iron, and the smell of smoke.' },
    { speaker: 'Elle', text: 'Fire alone will not be enough. Freeze him, then strike from above.' },
  ],
  king: [
    { speaker: 'The Dark King', text: 'A mage, in my hall? I outlawed your kind for a reason, girl.' },
    { speaker: 'Elle', text: 'You outlawed us because you feared us. Fire, ice, wind and time.' },
    { speaker: 'Elle', text: 'Everything you tried to take from this kingdom, I bring back now.' },
    { speaker: 'The Dark King', text: 'Then come closer, and let my shadows swallow your little sparks!' },
  ],
  freedom: [
    { speaker: 'Elle', text: 'It is over. The Dark King is gone, and the sun is rising.' },
    { speaker: 'Elle', text: 'From today, no one in this kingdom has to hide their magic.' },
  ],
};
