// level.js - the map, written as text so it is easy to read and edit.
//
//   #  solid ground          S  start
//   =  ledge (solid only     C  checkpoint
//      from above)           F  finish
//   .  air                   k  skeleton
//   G  gate: a wall from     h  flying pig that hops
//      here up to the sky,   b  flying pig that floats up and down
//      that opens once every z  zombie
//      enemy in its section is defeated
//   T  timed gate: like G, but opens for a moment when you step on
//   P  the pressure plate in the same section
//
// The level is a list of sections placed side by side. Each section's rows are
// aligned to the BOTTOM of the level, and short rows are filled with air.
// Heights ("up") count from the bottom row, which is 0.
//
// This is the tutorial course. Each section teaches one thing, and is built so
// that the only way forward is to do what its label says.

import { CONFIG } from './config.js';
import { MovingPlatform } from './entities/platform.js';
import { FlyingPig, Skeleton, Zombie } from './entities/enemies.js';
import { drawBars, drawCabin, drawGround, drawLamp, drawLedge } from './sprites.js';

const TILE = CONFIG.tile;
const ROWS = 20;

const SECTIONS = [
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
    label: '9. Step on the plate, hold Q to slow time, and run',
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
];

/** Read SECTIONS and build the level object the game uses. */
export function createLevel(sections = SECTIONS) {
  const level = new Level(sections.reduce((sum, section) => sum + section.width, 0));
  let offset = 0; // The column where the current section begins.
  for (const section of sections) {
    level.addSection(section, offset);
    offset += section.width;
  }
  return level;
}

class Level {
  constructor(columns) {
    this.columns = columns;
    this.width = columns * TILE;
    this.height = ROWS * TILE;
    // grid[row][column] holds '#', '=' or '.'
    this.grid = Array.from({ length: ROWS }, () => Array(columns).fill('.'));
    this.start = null;
    this.goal = null;
    this.checkpoints = [];
    this.platforms = [];
    this.labels = [];
    this.enemies = [];
    this.gates = new Map(); // column -> the enemies that must fall to open it
    this.switches = []; // One per section with a plate: { plates, timer }
    this.timedGates = new Map(); // column -> its switch
  }

  addSection(section, offset) {
    const firstRow = ROWS - section.rows.length;
    // Gates and plates only work with things in their own section.
    const local = { enemies: [], switch: { plates: [], timer: 0 } };
    section.rows.forEach((text, index) => {
      if (text.length > section.width) {
        throw new Error(`Section "${section.label}", row ${index} is too wide`);
      }
      [...text].forEach((symbol, column) => {
        this.addSymbol(symbol, offset + column, firstRow + index, local);
      });
    });
    this.enemies.push(...local.enemies);
    if (local.switch.plates.length > 0) this.switches.push(local.switch);

    for (const { from, to, tiles, period } of section.platforms ?? []) {
      const toPixels = ({ column, up }) => ({
        x: (offset + column) * TILE,
        y: (ROWS - 1 - up) * TILE,
      });
      this.platforms.push(new MovingPlatform({
        from: toPixels(from), to: toPixels(to), width: tiles * TILE, period,
      }));
    }

    this.labels.push({ text: section.label, x: (offset + 1) * TILE, y: 18 * TILE });
  }

  addSymbol(symbol, column, row, local) {
    // Markers describe the middle of the tile's bottom edge: where feet go.
    const point = { x: (column + 0.5) * TILE, y: (row + 1) * TILE };
    switch (symbol) {
      case '.': break;
      case '#':
      case '=': this.grid[row][column] = symbol; break;
      case 'G':
        // Fill the column from here up to the top, so it can't be jumped over.
        for (let r = row; r >= 0; r--) this.grid[r][column] = 'G';
        this.gates.set(column, local.enemies);
        break;
      case 'T':
        for (let r = row; r >= 0; r--) this.grid[r][column] = 'T';
        this.timedGates.set(column, local.switch);
        break;
      case 'P': local.switch.plates.push({ column, row }); break;
      case 'k': local.enemies.push(new Skeleton(point)); break;
      case 'h': local.enemies.push(new FlyingPig(point, 'hopper')); break;
      case 'b': local.enemies.push(new FlyingPig(point, 'bobber')); break;
      case 'z': local.enemies.push(new Zombie(point)); break;
      case 'S': this.start = point; break;
      case 'C': this.checkpoints.push(point); break;
      case 'F': this.goal = point; break;
      default: throw new Error(`Unknown map symbol "${symbol}"`);
    }
  }

  isSolid(column, row) {
    if (column < 0 || column >= this.columns) return true; // Walls at both ends.
    if (row < 0 || row >= ROWS) return false; // Open sky, bottomless pits.
    const tile = this.grid[row][column];
    if (tile === 'G') return !this.isGateOpen(column);
    if (tile === 'T') return this.timedGates.get(column).timer <= 0;
    return tile === '#';
  }

  /**
   * Standing on a plate holds its gate open. After stepping off, the gate
   * stays open for CONFIG.gates.timedOpen seconds. `dt` is world time, so
   * slowing time makes the gate stay open longer for the player.
   */
  update(dt, player) {
    for (const sw of this.switches) {
      const onPlate = sw.plates.some(({ column, row }) => player.x < (column + 1) * TILE
        && player.x + player.width > column * TILE
        && player.y + player.height > row * TILE
        && player.y < (row + 1) * TILE);
      sw.timer = onPlate ? CONFIG.gates.timedOpen : Math.max(0, sw.timer - dt);
    }
  }

  /** Close every timed gate, for a fresh start at a checkpoint. */
  reset() {
    for (const sw of this.switches) sw.timer = 0;
  }

  /** A gate opens when every enemy in its section has been defeated. */
  isGateOpen(column) {
    return this.gates.get(column).every((enemy) => !enemy.alive);
  }

  isLedge(column, row) {
    return this.grid[row]?.[column] === '=';
  }

  draw(ctx, view, activeCheckpoint, reachedGoal, time) {
    // Only visit tiles that are on screen.
    const firstColumn = Math.floor(view.x / TILE);
    const lastColumn = Math.min(this.columns - 1, Math.floor((view.x + CONFIG.screen.width) / TILE));
    for (let row = 0; row < ROWS; row++) {
      for (let column = firstColumn; column <= lastColumn; column++) {
        this.drawTile(ctx, column, row, column * TILE - view.x, row * TILE - view.y);
      }
    }

    // Plates: a button on the floor, with a bar above showing time left.
    for (const sw of this.switches) {
      for (const { column, row } of sw.plates) {
        const x = column * TILE - view.x;
        const y = (row + 1) * TILE - view.y;
        ctx.fillStyle = sw.timer > 0 ? '#8fe8df' : '#4fb8b0';
        ctx.fillRect(x + 1, y - (sw.timer > 0 ? 2 : 4), TILE - 2, 4);
        if (sw.timer > 0) {
          ctx.fillRect(x, y - 30, (TILE * 2) * (sw.timer / CONFIG.gates.timedOpen), 3);
        }
      }
    }

    // Lamps at checkpoints light up once reached.
    for (const point of this.checkpoints) {
      const lit = point.x <= activeCheckpoint.x;
      drawLamp(ctx, point.x - view.x, point.y - view.y, lit);
    }
    drawCabin(ctx, this.goal.x - view.x, this.goal.y - view.y, time, reachedGoal);
  }

  drawTile(ctx, column, row, x, y) {
    const tile = this.grid[row][column];
    if (tile === 'G' || tile === 'T') {
      if (!this.isSolid(column, row)) return; // Open: draw nothing.
      if (tile === 'G') drawBars(ctx, x, y, '#8a4a36', '#c86a4a'); // Rusty iron
      else drawBars(ctx, x, y, '#2f7f7a', '#8fe8df'); // Magic teal
      return;
    }
    if (this.isLedge(column, row)) {
      drawLedge(ctx, x, y);
    } else if (tile === '#') {
      // Grass on top where nothing sits above.
      drawGround(ctx, column, row, x, y, this.grid[row - 1]?.[column] !== '#');
    }
  }
}
