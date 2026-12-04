// tutorial.js - the tutorial course. Each section teaches one thing, and is
// built so that the only way forward is to do what its label says.
//
// The map symbols are explained at the top of level.js.

export const TUTORIAL = {
  name: 'Tutorial',
  goal: 'cabin', // What stands at F.
  sections: [
  {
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
    // The gate stays shut until both skeletons are defeated.
    label: '6. Stomp the skeletons to open the gate',
    width: 32,
    rows: [
      '.C.........k..........k....G....',
      '################################',
      '################################',
      '################################',
    ],
  },
  {
    // The pit is 11 tiles wide, too far for any jump, so you have to bounce
    // off the floating pig in the middle. The first pig hops on solid ground,
    // as a safe place to learn what a stomp does to its wings.
    label: '7. Flying pigs: stomp one and bounce across',
    width: 36,
    rows: [
      '.C.......h.........b................',
      '##############...........###########',
      '##############...........###########',
      '##############...........###########',
    ],
  },
  {
    // The tunnel is only 2 tiles tall, so you can't jump over the zombies,
    // and the block above it is too tall to climb. Zombies also can't be
    // stomped or walked through: two fireballs each is the only way.
    label: '8. Zombies! Press E to throw fireballs',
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
      '.C............z......z........',
      '##############################',
      '##############################',
      '##############################',
    ],
  },
  {
    // Stepping on the plate opens the gate for 1.2 seconds of world time. That is
    // not long enough to run there, unless time is slowed (Pim isn't slowed).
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
    // F marks the cabin door.
    label: '10. Bring the lunch home to the cabin',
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
