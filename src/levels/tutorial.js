// tutorial.js - the tutorial: Elle, still a teenager, finds her way home
// through her village at night. Each section teaches one thing, and is built
// so that the only way forward is to do what its label says.
//
// Elle starts with only the fireball. Her double jump awakens in section 9
// and her ice ball in section 10 (see `unlock`). They come last on purpose:
// with a double jump, the earlier sections could be jumped over.
//
// The map symbols are explained at the top of level.js.

export const TUTORIAL = {
  name: 'Tutorial: The Way Home',
  goal: 'house', // What stands at F: Elle's home.
  endStory: 'home',
  sections: [
  {
    story: 'village',
    // The last block is 6 tiles tall, higher than any jump from the floor, so
    // if you fall you have to climb back up the 3-tile block and try again.
    label: '1. Hold jump longer to go higher',
    width: 30,
    rows: [
      '........................###...',
      '........................###...',
      '........................###...',
      '..................###...###...',
      '............###...###...###...',
      '..S....###..###...###...###...',
      '##############################',
      '##############################',
      '##############################',
    ],
  },
  {
    label: '2. Pits: 2, 4 and 6 tiles wide',
    width: 36,
    rows: [
      '.C',
      '######..######....######......######',
      '######..######....######......######',
      '######..######....######......######',
    ],
  },
  {
    // The wall is 7 tiles tall and goes all the way down to the floor, so the
    // only way over it is to climb the ledges. There is no gap to walk under.
    label: '3. Jump up through ledges',
    width: 32,
    rows: [
      '....................############',
      '.............====...############',
      '....................############',
      '....................############',
      '......====..........############',
      '....................############',
      '.C..................############',
      '################################',
      '################################',
      '################################',
    ],
  },
  {
    label: '4. Ride across',
    width: 30,
    rows: [
      '.C',
      '#####....................#####',
      '#####....................#####',
      '#####....................#####',
    ],
    platforms: [
      { from: { column: 6, up: 2 }, to: { column: 21, up: 2 }, tiles: 3, period: 8 },
    ],
  },
  {
    label: '5. Ride up',
    width: 26,
    rows: [
      '..............########',
      '..............########',
      '..............########',
      '..............########',
      '..............########',
      '..............########',
      '..............########',
      '.C............########',
      '##########....############',
      '##########....############',
      '##########....############',
    ],
    platforms: [
      { from: { column: 10, up: 2 }, to: { column: 10, up: 10 }, tiles: 3, period: 6 },
    ],
  },
  {
    // The gate stays shut until both soldiers are defeated.
    story: 'soldiers',
    label: '6. Stomp the soldiers to open the gate',
    width: 32,
    rows: [
      '.C.........s..........s....G....',
      '################################',
      '################################',
      '################################',
    ],
  },
  {
    // The pit is 11 tiles wide, too far for any jump, so you have to bounce
    // off the hovering drone in the middle. The first drone hops on solid
    // ground, as a safe place to learn what a stomp does to its wings.
    label: '7. Drones: stomp one and bounce across',
    width: 36,
    rows: [
      '.C.......h.........f................',
      '##############...........###########',
      '##############...........###########',
      '##############...........###########',
    ],
  },
  {
    // The tunnel is only 2 tiles tall, so you can't jump over the axe
    // soldiers, and the block above it is too tall to climb. They also can't
    // be stomped or walked through: two fireballs each is the only way.
    story: 'spark',
    label: '8. Axe soldiers! Press E to throw fireballs',
    width: 30,
    rows: [
      '......######################..',
      '......######################..',
      '......######################..',
      '......######################..',
      '......######################..',
      '......######################..',
      '......######################..',
      '......######################..',
      '..............................',
      '.C............a......a........',
      '##############################',
      '##############################',
      '##############################',
    ],
  },
  {
    // The block is 6 tiles tall: too high for one jump, but not for two.
    unlock: 'doubleJump',
    story: 'wind',
    label: '9. Too high? Press jump again in mid-air',
    width: 24,
    rows: [
      '........................',
      '..............######....',
      '..............######....',
      '..............######....',
      '..............######....',
      '..............######....',
      '.C............######....',
      '########################',
      '########################',
      '########################',
    ],
  },
  {
    // Too wide even for a double jump: freeze the drone (F) and stand on it,
    // or bounce off it.
    unlock: 'ice',
    story: 'frost',
    label: '10. F: ice ball. Frozen enemies are safe to stand on',
    width: 28,
    rows: [
      '............................',
      '............................',
      '.............f..............',
      '............................',
      '............................',
      '.C..........................',
      '######................######',
      '######................######',
      '######................######',
    ],
  },
  {
    // F marks the door of Elle's home.
    label: '11. Find your way home',
    width: 24,
    rows: [
      '.C............F.........',
      '####################',
      '####################',
      '####################',
    ],
  },
],
};

// What the characters say. Elle is out after dark, and the King's
// soldiers are searching the village for anyone who uses magic.
export const TUTORIAL_STORY = {
  village: [
    { speaker: 'Elle', text: 'I stayed out too late in the dunes again. Mother will be so worried.' },
    { speaker: 'Elle', text: 'The King\'s soldiers are in the village tonight, looking for magic.' },
    { speaker: 'Elle', text: 'Magic is against the law. But I can\'t help it: sparks fly from my hands.' },
  ],
  soldiers: [
    { speaker: 'Elle', text: 'Soldiers, guarding the gate! If I jump on their helmets, maybe they will run.' },
  ],
  spark: [
    { speaker: 'Elle', text: 'Axe soldiers block the alley. I have to use my fire (E). Just this once.' },
  ],
  wind: [
    { speaker: 'Elle', text: 'That wall is too high... wait. The wind is lifting me!' },
    { speaker: 'Elle', text: 'A new power: jump, then jump again in mid-air.' },
  ],
  frost: [
    { speaker: 'Elle', text: 'My fingers are freezing. Frost? Fire AND frost? That is not supposed to happen.' },
    { speaker: 'Elle', text: 'An ice ball (F) freezes things solid. Frozen things make good stepping stones.' },
  ],
  home: [
    { speaker: 'Mother', text: 'Elle! Inside, quickly. Did anyone see you use your magic?' },
    { speaker: 'Elle', text: 'Mother, I can do fire, wind AND frost now. Why is magic a crime?' },
    { speaker: 'Mother', text: 'Because the Dark King fears it. One day, little spark, you will show him why.' },
  ],
};
