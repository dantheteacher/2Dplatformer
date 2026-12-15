// level.js - the map, written as text so it is easy to read and edit.
//
//   #  solid ground          S  start
//   =  ledge (solid only     C  checkpoint (a lantern)
//      from above)           F  finish (what stands there: see `goal`)
//   .  air                   s  sword soldier
//   G  gate: a wall from     h  dragonfly drone that hops
//      here up to the sky,   f  dragonfly drone that hovers up and down
//      that opens once every a  axe soldier
//      enemy in its section is defeated
//   T  timed gate: like G, but opens for a moment when you step on
//   P  the pressure plate in the same section
//   e  ember to collect
//
// The level is a list of sections placed side by side. Each section's rows are
// aligned to the BOTTOM of the level, and short rows are filled with air.
// Heights ("up") count from the bottom row, which is 0.
//
// Level 2 only:
//   w  shade                  ~  fire pit (costs a heart, like a pit)
//   K  the Dark King (boss)   g  a sword-soldier guard the Dark King summons later
//   {  fire geyser that erupts behind you when the Dark King wakes up
//   }  fire geyser that blocks the way out until the Dark King is beaten
//   (Both fill their column up to the ceiling, like gates, and hurt to touch.)
//
// A section can also have:
//   platforms  moving platforms (see MovingPlatform)
//   ceiling    fill this many rows at the top with rock (for caves)
//   zone       which art and music to use: 'village', 'dunes', 'cave',
//              'mountain', 'city' or 'palace'
//   story      a story beat to play when the player enters the section
//   kingAnchors  the columns the Dark King can teleport between
//
// A level can set `strength` (2 in level 2) to multiply every enemy's health,
// and `goal`: 'house' (Elle's home) or 'gate' (a great city gate).
//
// The levels themselves are in the levels/ folder.

import { CONFIG } from './config.js';
import { MovingPlatform } from './entities/platform.js';
import { AxeSoldier, DragonflyDrone, Shade, SwordSoldier } from './entities/enemies.js';
import { DarkKing } from './entities/darkKing.js';
import {
  drawBars, drawCityGate, drawEmber, drawGeyser, drawGround, drawHouse, drawLamp, drawLava, drawLedge,
} from './sprites.js';

const TILE = CONFIG.tile;
const ROWS = 20;

/** Build the level object the game uses from a level's data (see levels/). */
export function createLevel(data) {
  const { sections } = data;
  const level = new Level(sections.reduce((sum, section) => sum + section.width, 0));
  level.goalType = data.goal;
  level.strength = data.strength ?? 1;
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
    this.geysers = new Map(); // column -> { local, entry }: see isGeyserActive
    this.zones = Array(columns).fill('village'); // Which art each column uses.
    this.embers = []; // { x, y, taken }
    this.storyTriggers = []; // { x, id }: play story `id` when the player passes x.
    this.goalType = 'house';
    this.strength = 1; // Multiplies every enemy's health.
    this.time = 0; // For animating fire pits.
  }

  addSection(section, offset) {
    const firstRow = ROWS - section.rows.length;
    for (let c = 0; c < section.width; c++) this.zones[offset + c] = section.zone ?? 'village';
    // A cave ceiling: solid rock across the top rows.
    for (let row = 0; row < (section.ceiling ?? 0); row++) {
      for (let c = 0; c < section.width; c++) this.grid[row][offset + c] = '#';
    }
    if (section.story) this.storyTriggers.push({ x: (offset + 1) * TILE, id: section.story });
    // Gates and plates only work with things in their own section.
    const local = { enemies: [], minions: [], switch: { plates: [], timer: 0 } };
    section.rows.forEach((text, index) => {
      if (text.length > section.width) {
        throw new Error(`Section "${section.label}", row ${index} is too wide`);
      }
      [...text].forEach((symbol, column) => {
        this.addSymbol(symbol, offset + column, firstRow + index, local);
      });
    });
    // The Dark King gets his guards and the places he can teleport to.
    const king = local.enemies.find((enemy) => enemy.isBoss);
    if (king) {
      king.minions = local.minions;
      king.anchors = (section.kingAnchors ?? []).map((c) => (offset + c + 0.5) * TILE);
      if (!king.anchors.includes(king.spawn.x)) king.anchors.push(king.spawn.x);
    }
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

    if (section.label) {
      this.labels.push({ text: section.label, x: (offset + 1) * TILE, y: 18 * TILE });
    }
  }

  addSymbol(symbol, column, row, local) {
    // Markers describe the middle of the tile's bottom edge: where feet go.
    const point = { x: (column + 0.5) * TILE, y: (row + 1) * TILE };
    switch (symbol) {
      case '.': break;
      case '#':
      case '=': this.grid[row][column] = symbol; break;
      case '{':
      case '}':
        for (let r = row; r >= 0 && this.grid[r][column] !== '#'; r--) this.grid[r][column] = symbol;
        this.geysers.set(column, { local, entry: symbol === '{' });
        break;
      case 'G':
        // Fill the column from here up to the top, so it can't be jumped over.
        for (let r = row; r >= 0 && this.grid[r][column] !== '#'; r--) this.grid[r][column] = 'G';
        this.gates.set(column, local.enemies);
        break;
      case 'T':
        for (let r = row; r >= 0 && this.grid[r][column] !== '#'; r--) this.grid[r][column] = 'T';
        this.timedGates.set(column, local.switch);
        break;
      case 'P': local.switch.plates.push({ column, row }); break;
      case 'e': this.embers.push({ x: point.x, y: point.y - TILE / 2, taken: false }); break;
      case '~': this.grid[row][column] = '~'; break;
      case 's': local.enemies.push(new SwordSoldier(point, this.strength)); break;
      case 'h': local.enemies.push(new DragonflyDrone(point, 'hopper', this.strength)); break;
      case 'f': local.enemies.push(new DragonflyDrone(point, 'hover', this.strength)); break;
      case 'a': local.enemies.push(new AxeSoldier(point, this.strength)); break;
      case 'w': local.enemies.push(new Shade(point, this.strength)); break;
      case 'K': local.enemies.push(new DarkKing(point, this.strength)); break;
      case 'g': {
        const guard = new SwordSoldier(point, this.strength);
        guard.startsDormant = true; // Hidden until the Dark King summons it.
        local.enemies.push(guard);
        local.minions.push(guard);
        break;
      }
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
    if (tile === '{' || tile === '}') return this.isGeyserActive(column);
    return tile === '#';
  }

  /**
   * Geysers belong to the Dark King in their section. The exit geyser erupts
   * for as long as he lives; the entry one only once he has woken up, so
   * you can walk in, but not back out, until the fight is over.
   */
  isGeyserActive(column) {
    const { local, entry } = this.geysers.get(column);
    const boss = local.enemies.find((enemy) => enemy.isBoss);
    if (!boss?.alive) return false;
    return entry ? boss.awake : true;
  }

  /** The column of an erupting geyser this box is touching, or -1. */
  touchingGeyser(body) {
    for (const column of this.geysers.keys()) {
      if (!this.isGeyserActive(column)) continue;
      const left = column * TILE;
      if (body.x + body.width >= left - 1 && body.x <= left + TILE + 1) return column;
    }
    return -1;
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

  isLava(column, row) {
    return this.grid[row]?.[column] === '~';
  }

  /** Is any part of this box touching lava? */
  touchesLava(body) {
    const left = Math.floor(body.x / TILE);
    const right = Math.floor((body.x + body.width - 1) / TILE);
    const row = Math.floor((body.y + body.height - 4) / TILE); // Just above the feet.
    for (let column = left; column <= right; column++) {
      if (this.isLava(column, row)) return true;
    }
    return false;
  }

  isLedge(column, row) {
    return this.grid[row]?.[column] === '=';
  }

  draw(ctx, view, activeCheckpoint, reachedGoal, time) {
    this.time = time;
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

    // Lanterns at checkpoints light up once reached: Elle lights them with fire.
    for (const point of this.checkpoints) {
      const lit = point.x <= activeCheckpoint.x;
      drawLamp(ctx, point.x - view.x, point.y - view.y, lit);
    }
    if (this.goalType === 'house') {
      drawHouse(ctx, this.goal.x - view.x, this.goal.y - view.y, time, reachedGoal);
    } else {
      drawCityGate(ctx, this.goal.x - view.x, this.goal.y - view.y, time, reachedGoal);
    }

    // Embers bob gently up and down.
    for (const ember of this.embers) {
      if (ember.taken) continue;
      const bob = Math.round(Math.sin(time * 3 + ember.x) * 2);
      drawEmber(ctx, ember.x - view.x, ember.y - view.y + bob, time);
    }
  }

  drawTile(ctx, column, row, x, y) {
    const tile = this.grid[row][column];
    if (tile === 'G' || tile === 'T') {
      if (!this.isSolid(column, row)) return; // Open: draw nothing.
      if (tile === 'G') drawBars(ctx, x, y, '#4a3a30', '#8a7460'); // Dark iron
      else drawBars(ctx, x, y, '#2f7f7a', '#8fe8df'); // Magic teal
      return;
    }
    if (tile === '{' || tile === '}') {
      const bottom = this.grid[row + 1]?.[column] === '#';
      drawGeyser(ctx, column, x, y, this.isGeyserActive(column), bottom, this.time);
    } else if (tile === '~') {
      drawLava(ctx, column, x, y, this.grid[row - 1]?.[column] !== '~', this.time);
    } else if (this.isLedge(column, row)) {
      drawLedge(ctx, x, y, this.zones[column]);
    } else if (tile === '#') {
      // Grass on top where nothing sits above.
      drawGround(ctx, column, row, x, y, this.grid[row - 1]?.[column] !== '#', this.zones[column]);
    }
  }
}
