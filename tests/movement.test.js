// Automatic checks for movement. Run with: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { Game } from '../src/game.js';
import { Input } from '../src/input.js';
import { solve } from './solver.js';

CONFIG.devShortcuts = true; // The tests use the section shortcuts.
const STEP = CONFIG.loop.step;
const TILE = CONFIG.tile;

function newGame() {
  const input = new Input();
  return { input, game: new Game(input, { story: false }) };
}

function run(game, seconds, eachStep = () => {}) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    game.step(STEP);
    eachStep();
  }
}

/** Jump, holding the key for a while, and return the height reached in pixels. */
function jumpHeight(holdSeconds) {
  const { game, input } = newGame();
  run(game, 0.1);
  const startY = game.player.y;
  let top = startY;
  const track = () => { top = Math.min(top, game.player.y); };
  input.press('Space');
  run(game, holdSeconds, track);
  input.release('Space');
  run(game, 1, track);
  return startY - top;
}

/** Put the player on the left lip of the first pit, at full speed. */
function atFirstPit() {
  const { game, input } = newGame();
  const edge = 36 * TILE;
  game.player.placeAt({ x: edge - 40, y: 17 * TILE });
  game.player.vx = CONFIG.player.maxSpeed;
  input.press('ArrowRight');
  while (game.player.grounded) game.step(STEP);
  return { game, input };
}

test('the player stands still on the ground', () => {
  const { game } = newGame();
  const { x, y } = game.player;
  run(game, 2);
  assert.equal(game.player.x, x);
  assert.equal(game.player.y, y);
  assert.ok(game.player.grounded);
});

test('running builds up to top speed and slides to a stop', () => {
  const { game, input } = newGame();
  input.press('ArrowRight');
  run(game, 0.1);
  assert.ok(game.player.vx > 0 && game.player.vx < CONFIG.player.maxSpeed);
  run(game, 0.2);
  assert.equal(game.player.vx, CONFIG.player.maxSpeed);
  input.release('ArrowRight');
  run(game, 0.05);
  assert.ok(game.player.vx > 0, 'should still be sliding');
  run(game, 0.3);
  assert.equal(game.player.vx, 0);
});

test('holding jump goes higher than tapping it', () => {
  const tap = jumpHeight(0.02);
  const medium = jumpHeight(0.15);
  const full = jumpHeight(0.6);
  assert.ok(tap < 1.5 * TILE, `tap was ${tap}`);
  assert.ok(medium > tap + 8 && medium < full - 8, `medium was ${medium}`);
  assert.ok(full > 4 * TILE && full < 5 * TILE, `full was ${full}`);
});

test('coyote time: a slightly late jump works, a very late one does not', () => {
  for (const [delay, works] of [[0.06, true], [0.15, false]]) {
    const { game, input } = atFirstPit();
    run(game, delay);
    input.press('Space');
    game.step(STEP);
    assert.equal(game.player.vy < 0, works, `delay ${delay}`);
  }
});

test('jump buffer: a slightly early press jumps on landing', () => {
  for (const [early, works] of [[0.08, true], [0.25, false]]) {
    // Measure how long a full jump takes, then repeat it with an early press.
    const { game, input } = newGame();
    run(game, 0.1);
    input.press('Space');
    let airSteps = 0;
    do { game.step(STEP); airSteps++; } while (!game.player.grounded);
    input.release('Space');
    run(game, 0.2);

    input.press('Space');
    run(game, airSteps * STEP - early);
    input.release('Space');
    input.press('Space');
    let jumpedAgain = false;
    run(game, early + 0.05, () => { jumpedAgain ||= game.player.vy < -200; });
    assert.equal(jumpedAgain, works, `pressed ${early}s early`);
  }
});

test('the same inputs give the same result at any frame rate', () => {
  const results = [30, 60, 144, 240].map((fps) => {
    const { game, input } = newGame();
    input.press('ArrowRight');
    input.press('Space');
    for (let i = 0; i < fps; i++) game.advance(1 / fps);
    return game.player.x;
  });
  // Screens can disagree by at most one physics step of travel.
  const spread = Math.max(...results) - Math.min(...results);
  assert.ok(spread <= CONFIG.player.maxSpeed * STEP + 0.01, `spread was ${spread}`);
});

test('walls block the player', () => {
  const { game, input } = newGame();
  input.press('ArrowRight');
  run(game, 2);
  assert.equal(game.player.x + game.player.width, 7 * TILE);
});

test('platforms carry the player without slipping or dropping', () => {
  for (const platform of newGame().game.platforms.keys()) {
    const { game } = newGame();
    const ride = game.platforms[platform];
    game.player.placeAt({ x: ride.x + 20, y: ride.y });
    game.step(STEP);
    const offset = game.player.x - ride.x;
    run(game, ride.period * 2, () => {
      assert.equal(game.player.platform, ride);
      assert.ok(Math.abs(game.player.x - ride.x - offset) < 0.5);
    });
  }
});

test('jumping straight up on a moving platform keeps its momentum', () => {
  const { game, input } = newGame();
  const ride = game.platforms[0];
  game.player.placeAt({ x: ride.x + 20, y: ride.y });
  run(game, ride.period / 4); // Fastest point.
  input.press('Space');
  game.step(STEP);
  assert.ok(game.player.vx > 80, `kept ${game.player.vx}`);
});

test('falling into a pit returns you to the last checkpoint', () => {
  const { game, input } = atFirstPit();
  input.releaseAll();
  run(game, 1.5);
  assert.equal(game.player.x + game.player.width / 2, game.level.checkpoints[0].x);
  assert.ok(game.player.grounded);
  assert.equal(game.hearts, CONFIG.player.hearts - 1, 'a pit costs a heart');
});

test('pausing freezes the world, and R restarts', () => {
  const { game, input } = newGame();
  input.press('ArrowRight');
  run(game, 0.3);
  input.press('Escape');
  game.step(STEP);
  const { x } = game.player;
  run(game, 1);
  assert.equal(game.player.x, x);
  input.press('KeyR');
  game.step(STEP);
  assert.equal(game.state, 'playing');
  assert.ok(game.player.x < x);
});

test('the course can be finished from start to goal', () => {
  const { solved, furthest } = solve();
  assert.ok(solved, `the solver got stuck near column ${furthest.toFixed(0)}`);
});

// --- Enemies and "no shortcuts" ---------------------------------------------

/** The column where a section starts, found by its label. */
function sectionStart(game, labelStart) {
  const label = game.level.labels.find((l) => l.text.startsWith(labelStart));
  return label.x / TILE - 1;
}

/** Make every touch hurt, as if stomping did not exist. Fireballs too. */
function noStomping(game) {
  noFireballs(game);
  game.checkEnemies = function () {
    for (const enemy of this.enemies) {
      const p = this.player;
      const touching = enemy.active && p.x < enemy.x + enemy.width && p.x + p.width > enemy.x
        && p.y < enemy.y + enemy.height && p.y + p.height > enemy.y;
      if (touching) return this.hurt();
    }
  };
}

function noFireballs(game) {
  game.castFireball = () => {};
}

function noSlowMotion(game) {
  game.canSlow = () => false;
}

test('touching a sword soldier from the side costs a heart and knocks you back', () => {
  const { game, input } = newGame();
  const soldier = game.enemies.find((e) => e.constructor.name === 'SwordSoldier');
  game.safeTimer = 0;
  game.player.placeAt({ x: soldier.x - 20, y: soldier.y + soldier.height });
  input.press('ArrowRight');
  let knockedBack = false;
  run(game, 0.5, () => { knockedBack ||= game.player.vx < 0; });
  assert.equal(game.hearts, CONFIG.player.hearts - 1);
  assert.ok(knockedBack);
});

test('losing every heart restarts the level from the start, with full hearts', () => {
  const { game } = newGame();
  game.checkpoint = game.level.checkpoints[2];
  game.player.placeAt({ x: 5000, y: 0 });
  for (let i = 0; i < CONFIG.player.hearts - 1; i++) game.hurt();
  assert.equal(game.hearts, 1);
  game.hurt();
  assert.equal(game.hearts, CONFIG.player.hearts);
  assert.equal(game.checkpoint, game.level.start);
  assert.equal(game.player.x + game.player.width / 2, game.level.start.x);
});

test('stomping a sword soldier defeats it and bounces you up', () => {
  const { game } = newGame();
  const soldier = game.enemies.find((e) => e.constructor.name === 'SwordSoldier');
  game.player.placeAt({ x: soldier.x + soldier.width / 2, y: soldier.y - 20 });
  game.player.vy = 100;
  run(game, 0.15);
  assert.equal(soldier.alive, false);
  assert.ok(game.player.vy < 0, 'should bounce');
  assert.equal(game.hits, 0);
});

test('a dragonfly drone loses its wings on the first stomp and falls on the second', () => {
  const { game } = newGame();
  const drone = game.enemies.find((e) => e.constructor.name === 'DragonflyDrone');
  drone.stomp();
  assert.equal(drone.winged, false);
  assert.equal(drone.alive, true);
  drone.stomp();
  assert.equal(drone.alive, false);
});

test('the soldier gate opens only when both soldiers are defeated', () => {
  const { game } = newGame();
  const [column, guards] = [...game.level.gates][0];
  const row = 15;
  assert.equal(game.level.isSolid(column, row), true);
  guards[0].alive = false;
  assert.equal(game.level.isSolid(column, row), true);
  guards[1].alive = false;
  assert.equal(game.level.isSolid(column, row), false);
});

test('no shortcut: the ledge wall cannot be passed without the ledges', () => {
  const removeLedges = (game) => {
    game.level.grid.forEach((row) => row.forEach((tile, i) => { if (tile === '=') row[i] = '.'; }));
  };
  const { solved, furthest } = solve(15000, removeLedges);
  const { game } = newGame();
  const wall = sectionStart(game, '3.') + 20;
  assert.ok(!solved && furthest < wall, `got to column ${furthest.toFixed(0)}`);
});

test('no shortcut: the soldier gate cannot be passed without defeating them', () => {
  const { solved, furthest } = solve(15000, noStomping);
  const { game } = newGame();
  const gate = [...game.level.gates.keys()][0];
  assert.ok(!solved && furthest < gate, `got to column ${furthest.toFixed(0)}`);
});

test('no shortcut: the drone pit cannot be crossed without bouncing on a drone', () => {
  const openGateThenNoStomping = (game) => {
    for (const guard of [...game.level.gates.values()][0]) guard.alive = false;
    noStomping(game);
  };
  const { solved, furthest } = solve(15000, openGateThenNoStomping);
  const { game } = newGame();
  const farSide = sectionStart(game, '7.') + 25;
  assert.ok(!solved && furthest < farSide, `got to column ${furthest.toFixed(0)}`);
});

test('no shortcut: the tall block in section 1 cannot be jumped from the floor', () => {
  // Remove the three smaller blocks, so the floor is the only place to jump from.
  const flatten = (game) => {
    for (let row = 0; row < game.level.grid.length; row++) {
      for (let column = 7; column < 21; column++) {
        if (row < 17) game.level.grid[row][column] = '.';
      }
    }
  };
  const { solved, furthest } = solve(15000, flatten);
  assert.ok(!solved && furthest < 24, `got to column ${furthest.toFixed(0)}`);
});

// --- Milestone 2: spells and axe soldiers ----------------------------------------

/** A game with the player standing at the start of a section. */
function atSection(number) {
  const { game, input } = newGame();
  input.press(`Digit${number}`);
  game.step(STEP);
  input.releaseAll();
  game.safeTimer = 0;
  return { game, input };
}

test('a fireball defeats a sword soldier in one hit', () => {
  const { game, input } = atSection(6);
  const soldier = game.level.gates.values().next().value[0];
  game.player.placeAt({ x: soldier.x - 60, y: soldier.y + soldier.height });
  game.player.facing = 1;
  input.press('KeyE');
  run(game, 0.4);
  assert.equal(soldier.alive, false);
  assert.ok(game.fireballs.every((f) => !f.burning), 'the fireball goes out on a hit');
});

test('an axe soldier takes two fireballs, and blocks the way until then', () => {
  const { game, input } = atSection(8);
  const axeSoldier = game.enemies.find((e) => e.constructor.name === 'AxeSoldier');
  input.press('ArrowRight');
  run(game, 3);
  assert.ok(game.player.x + game.player.width <= axeSoldier.x + 1, 'should not pass the axe soldier');
  input.releaseAll();
  game.player.facing = 1;
  game.player.placeAt({ x: axeSoldier.x - 70, y: axeSoldier.y + axeSoldier.height });
  game.safeTimer = 10;
  input.press('KeyE');
  run(game, 0.4); // Longer than the fireball cooldown.
  assert.equal(axeSoldier.alive, true);
  assert.equal(axeSoldier.health, 1);
  input.release('KeyE');
  game.step(STEP);
  input.press('KeyE');
  run(game, 0.3);
  assert.equal(axeSoldier.alive, false);
});

test('slow motion slows the world but not the player', () => {
  const { game, input } = newGame();
  const platform = game.platforms[0];
  const before = platform.time;
  input.press('KeyW');
  input.press('ArrowRight');
  run(game, 0.3);
  assert.ok(Math.abs(platform.time - before - 0.3 * CONFIG.spells.slow.scale) < 0.01);
  assert.equal(game.player.vx, CONFIG.player.maxSpeed);
  input.release('ArrowRight');
  input.release('KeyW');
  game.step(STEP);
  assert.equal(game.timeScale, 1, 'letting go stops it at once');
  input.press('KeyW');
  game.step(STEP);
  assert.equal(game.timeScale, CONFIG.spells.slow.scale, 'holding again restarts it');
  run(game, CONFIG.spells.slow.meter);
  assert.equal(game.timeScale, 1, 'an empty meter stops it, even while held');
  input.release('KeyW');
  run(game, 0.2);
  input.press('KeyW');
  game.step(STEP);
  assert.equal(game.timeScale, 1, 'it needs to refill a little first');
});

test('no shortcut: the axe-soldier tunnel cannot be passed without fireballs', () => {
  const { solved, furthest } = solve(15000, noFireballs);
  const { game } = newGame();
  const tunnelEnd = sectionStart(game, '8.') + 28;
  assert.ok(!solved && furthest < tunnelEnd, `got to column ${furthest.toFixed(0)}`);
});

test('no shortcut: the timed gate cannot be reached without slow motion', () => {
  const { solved, furthest } = solve(15000, noSlowMotion);
  const gate = [...newGame().game.level.timedGates.keys()][0];
  assert.ok(!solved && furthest < gate, `got to column ${furthest.toFixed(0)}`);
});

test('reaching the door of home ends the tutorial with Elle hopping for joy', () => {
  const { game, input } = newGame();
  const door = game.level.goal;
  game.player.placeAt({ x: door.x - 40, y: door.y });
  input.press('ArrowRight');
  run(game, 1);
  assert.equal(game.state, 'finished');
  assert.ok(game.player.celebrating);
  assert.equal(game.player.x + game.player.width / 2, door.x, 'stands at the door');
  let hopped = false;
  run(game, 1, () => { hopped ||= game.player.vy < 0; });
  assert.ok(hopped);
  assert.equal(game.player.x + game.player.width / 2, door.x, 'keys no longer move Elle');
});

// --- Level 1: the walled city, embers and story ------------------------------

function newLevel1(story = true) {
  const input = new Input();
  return { input, game: new Game(input, { level: 'level1', story }) };
}

test('level 1 can be finished from start to the city gate', () => {
  const { solved, furthest } = solve(150000, () => {}, { level: 'level1' });
  assert.ok(solved, `the solver got stuck near column ${furthest.toFixed(0)}`);
});

test('level 1 crosses the dunes, the caves and the mountains, with 20 embers', () => {
  const { level } = newLevel1().game;
  assert.equal(level.columns, 502);
  assert.deepEqual([0, 191, 192, 361, 362, 501].map((c) => level.zones[c]),
    ['dunes', 'dunes', 'cave', 'cave', 'mountain', 'mountain']);
  assert.equal(level.embers.length, 20);
});

test('every ember is in open air, low enough to reach from something to stand on', () => {
  const { level } = newLevel1().game;
  const standable = (column, row) => level.isSolid(column, row) || level.isLedge(column, row);
  for (const ember of level.embers) {
    const column = Math.floor(ember.x / TILE);
    const row = Math.floor(ember.y / TILE);
    assert.ok(!level.isSolid(column, row), `ember at column ${column} is inside rock`);
    // Something to stand on at most 4 tiles below, within 3 columns either side.
    let reachable = false;
    for (let c = column - 3; c <= column + 3; c++) {
      for (let r = row + 1; r <= row + 5; r++) {
        if (standable(c, r) && !level.isSolid(c, r - 1)) reachable = true;
      }
    }
    // Or a drone to bounce off floats close underneath.
    reachable ||= level.enemies.some((e) => e.constructor.name === 'DragonflyDrone'
      && Math.abs(e.x - ember.x) < 3 * TILE && e.y > ember.y && e.y - ember.y <= 5 * TILE);
    // Or a moving platform passes close underneath.
    reachable ||= level.platforms.some((p) => [p.from, p.to].some((end) => (
      Math.abs(end.x + p.width / 2 - ember.x) < 7 * TILE && end.y - ember.y > 0 && end.y - ember.y <= 5 * TILE)));
    assert.ok(reachable, `ember at column ${column} looks out of reach`);
  }
});

test('touching an ember collects it, and it stays collected after a respawn', () => {
  const { game } = newLevel1(false);
  const ember = game.level.embers[0];
  game.player.placeAt({ x: ember.x, y: ember.y + 8 }); // Feet on the block below it.
  game.step(STEP);
  assert.equal(game.embersTaken, 1);
  game.respawn();
  assert.equal(game.embersTaken, 1);
  game.restartLevel();
  assert.equal(game.embersTaken, 0, 'running out of hearts starts the embers over');
});

test('dialogue freezes the world until the player reads through it', () => {
  const { game, input } = newLevel1();
  game.step(STEP);
  assert.ok(game.dialogue, 'the first story beat opens at the start');
  const { x } = game.player;
  input.press('ArrowRight');
  run(game, 1);
  assert.equal(game.player.x, x, 'Elle waits while the dialogue is open');
  for (let i = 0; i < 20 && game.dialogue; i++) {
    input.press('Enter');
    game.step(STEP);
    input.release('Enter');
  }
  assert.equal(game.dialogue, null);
  run(game, 0.5);
  assert.ok(game.player.x > x, 'and moves again afterwards');
});

test('reaching the city gate plays the last story beat, then the sun rises', () => {
  const { game, input } = newLevel1();
  game.storyPlayed.add('mountain');
  const goal = game.level.goal;
  game.checkpoint = game.level.checkpoints.at(-1);
  game.respawn();
  input.press('ArrowRight');
  run(game, 2);
  assert.ok(game.dialogue, 'Elle speaks at the gate');
  input.releaseAll();
  for (let i = 0; i < 20 && game.dialogue; i++) {
    input.press('Enter');
    game.step(STEP);
    input.release('Enter');
  }
  assert.equal(game.state, 'finished');
  assert.equal(game.player.x + game.player.width / 2, goal.x, 'Elle stops at the gate');
  run(game, 4.1);
  assert.equal(game.sunrise, 1);
});

test('finishing the tutorial and pressing Enter moves on to level 1', () => {
  const { game, input } = newGame();
  const door = game.level.goal;
  game.player.placeAt({ x: door.x - 20, y: door.y });
  input.press('ArrowRight');
  run(game, 0.5);
  assert.equal(game.state, 'finished');
  input.press('Enter');
  game.step(STEP);
  assert.equal(game.exit, null, 'too soon: a mashed key does not skip the ending');
  input.release('Enter');
  run(game, 1.5);
  input.press('Enter');
  game.step(STEP);
  assert.equal(game.exit, 'level1');
});

test('a fireball flies at most its range, then fizzles out', () => {
  const { game, input } = atSection(9); // Flat, open ground.
  game.player.facing = 1;
  input.press('KeyE');
  game.step(STEP);
  const fireball = game.fireballs[0];
  const startX = fireball.x;
  run(game, 2);
  const flew = fireball.x - startX;
  const { range } = CONFIG.spells.fireball;
  assert.ok(flew > range - 5 && flew <= range + 3, `flew ${flew}`);
  assert.equal(game.fireballs.length, 0, 'and is gone after the puff of smoke');
});

test('the game reports jumps, embers and lamps as events, for sounds', () => {
  const { game, input } = newLevel1(false);
  input.press('Space');
  game.step(STEP);
  assert.ok(game.events.includes('jump'));
  const ember = game.level.embers[0];
  game.player.placeAt({ x: ember.x, y: ember.y + 8 });
  game.step(STEP);
  assert.ok(game.events.includes('ember'));
  const lamp = game.level.checkpoints[0];
  game.player.placeAt({ x: lamp.x + 8, y: lamp.y });
  game.step(STEP);
  assert.ok(game.events.includes('lamp'));
});
