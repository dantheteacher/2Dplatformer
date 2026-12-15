// tutorial.js - the tutorial: young Elle, still a girl, finds her way home
// through her village at night. Each section teaches one thing, and is built
// so that the only way forward is to do what its label says.
//
// The map symbols are explained at the top of level.js.

export const TUTORIAL = {
  name: 'Tutorial: The Way Home',
  goal: 'house', // What stands at F: Elle's home.
  hero: 'youngElle',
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
    // Stepping on the plate opens the gate for 1.2 seconds of world time. That is
    // not long enough to run there, unless time is slowed (Elle isn't slowed).
    label: '9. Step on the plate, hold W to slow time, and run',
    width: 34,
    rows: [
      '.C..P..................T..........',
      '##################################',
      '##################################',
      '##################################',
    ],
  },
  {
    // F marks the door of Elle's home.
    label: '10. Find your way home',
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

// What the characters say. Young Elle is out after dark, and the King's
// soldiers are searching the village for anyone who uses magic.
export const TUTORIAL_STORY = {
  village: [
    { speaker: 'Young Elle', text: 'I stayed out too late in the dunes again. Mother will be so worried.' },
    { speaker: 'Young Elle', text: 'The King\'s soldiers are in the village tonight, looking for magic.' },
    { speaker: 'Young Elle', text: 'Magic is against the law. But I can\'t help it: sparks fly from my hands.' },
  ],
  soldiers: [
    { speaker: 'Young Elle', text: 'Soldiers, guarding the gate! If I jump on their helmets, maybe they will run.' },
  ],
  spark: [
    { speaker: 'Young Elle', text: 'Axe soldiers block the alley. I have to use my fire. Just this once.' },
    { speaker: 'Young Elle', text: 'And if I hold my breath and wish, time itself slows down around me.' },
  ],
  home: [
    { speaker: 'Mother', text: 'Elle! Inside, quickly. Did anyone see you use your magic?' },
    { speaker: 'Young Elle', text: 'Only the soldiers... Mother, why is magic a crime?' },
    { speaker: 'Mother', text: 'Because the Dark King fears it. One day, little spark, you will show him why.' },
  ],
};
