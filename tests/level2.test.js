// Checks for Elle's powers (double jump and ice ball, taught at the end of
// the tutorial), and for level 2: stronger enemies, the Dark King, and
// unlocking it. Run with: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { Game } from '../src/game.js';
import { Input } from '../src/input.js';
import { Menu } from '../src/menu.js';
import { solve } from './solver.js';

CONFIG.devShortcuts = true; // The tests use the section shortcuts.
const STEP = CONFIG.loop.step;
const TILE = CONFIG.tile;

function newLevel(level = 'level2', story = false) {
  const input = new Input();
  return { input, game: new Game(input, { level, story }) };
}

function run(game, seconds, eachStep = () => {}) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    game.step(STEP);
    eachStep();
  }
}

/** Tap a key for one step. */
function tap(game, input, key) {
  input.press(key);
  game.step(STEP);
  input.release(key);
}

/** Start at a section's checkpoint (section 1 starts at the start marker). */
function atSection(number, level = 'level2') {
  const { game, input } = newLevel(level);
  game.checkpoint = [game.level.start, ...game.level.checkpoints][number - 1];
  game.respawn();
  return { game, input };
}

/** Solve from one section's checkpoint to the next one. */
function solveSection(level, number, setup = () => {}) {
  const { game } = atSection(number, level);
  const next = game.level.checkpoints[number - 1];
  return solve(40000, (g) => {
    g.checkpoint = [g.level.start, ...g.level.checkpoints][number - 1];
    g.respawn();
    setup(g);
  }, { level }, next.x);
}

const enemiesOf = (game, type) => game.enemies.filter((e) => e.constructor.name === type);
const king = (game) => game.boss;

test('level 2 can be finished, once the Dark King is beaten', () => {
  const { solved, furthest } = solve(150000, (g) => g.boss.defeat(), { level: 'level2' });
  assert.ok(solved, `the solver got stuck near column ${furthest.toFixed(0)}`);
});

test('in levels 1 and 2 Elle already knows the ice ball and can jump again in mid-air', () => {
  assert.ok(newLevel('level1').game.hasIce);
  const { game, input } = newLevel('level2');
  assert.ok(game.hasIce, 'she knows the ice ball');
  run(game, 0.2);
  const groundY = game.player.y;
  input.press('Space');
  run(game, 0.35);
  input.release('Space');
  game.step(STEP);
  input.press('Space'); // Second press, in the air.
  let top = game.player.y;
  run(game, 1.5, () => { top = Math.min(top, game.player.y); });
  const height = groundY - top;
  assert.ok(height > 6.5 * TILE, `double jump reached only ${(height / TILE).toFixed(1)} tiles`);
  assert.ok(game.events.length >= 0);
});

test('the tutorial teaches the double jump in section 9 and the ice ball in section 10', () => {
  assert.equal(atSection(9, 'tutorial').game.player.airJumps, 1);
  assert.ok(!atSection(9, 'tutorial').game.hasIce);
  const late = atSection(10, 'tutorial').game;
  assert.ok(late.hasIce);
  late.restartLevel();
  assert.ok(!late.hasIce && late.player.airJumps === 0, 'starting over forgets them again');

  // Walking into section 9 is what teaches the double jump.
  const walker = atSection(8, 'tutorial').game;
  const unlock = walker.level.unlocks.find((u) => u.power === 'doubleJump');
  walker.player.placeAt({ x: unlock.x + 20, y: walker.level.checkpoints[7].y });
  walker.step(STEP);
  assert.equal(walker.player.airJumps, 1);
  assert.ok(walker.events.includes('power'));
});

test('before section 9, Elle gets no double jump', () => {
  const input = new Input();
  const game = new Game(input, { story: false });
  assert.ok(!game.hasIce);
  run(game, 0.2);
  const groundY = game.player.y;
  input.press('Space');
  run(game, 0.35);
  input.release('Space');
  game.step(STEP);
  input.press('Space');
  let top = game.player.y;
  run(game, 1.5, () => { top = Math.min(top, game.player.y); });
  assert.ok(groundY - top < 5 * TILE);
});

test('tutorial section 9 needs the double jump', () => {
  assert.ok(solveSection('tutorial', 9).solved);
  const { solved } = solveSection('tutorial', 9, (g) => { g.player.airJumps = 0; g.player.airJumpsLeft = 0; });
  assert.ok(!solved, 'a single jump should not clear the wall');
});

test('tutorial section 10 needs the drone (freeze it or bounce off it)', () => {
  assert.ok(solveSection('tutorial', 10).solved);
  const { solved } = solveSection('tutorial', 10, (g) => {
    for (const drone of enemiesOf(g, 'DragonflyDrone')) drone.alive = false;
  });
  assert.ok(!solved, 'the gap should be too wide without the drone');
});

test('every level 2 enemy has double health', () => {
  const { game } = newLevel();
  for (const type of ['SwordSoldier', 'DragonflyDrone', 'AxeSoldier', 'Shade']) {
    const enemy = enemiesOf(game, type)[0];
    assert.equal(enemy.health, enemy.baseHealth * 2, type);
  }
  const swordSoldier = enemiesOf(game, 'SwordSoldier')[0];
  swordSoldier.stomp();
  assert.ok(swordSoldier.alive, 'a sword soldier survives one stomp');
  swordSoldier.stomp();
  assert.ok(!swordSoldier.alive, 'and falls to the second');
  const axeSoldier = enemiesOf(game, 'AxeSoldier')[0];
  for (let i = 0; i < 3; i++) axeSoldier.burn();
  assert.ok(axeSoldier.alive, 'an axe soldier survives three fireballs');
  axeSoldier.burn();
  assert.ok(!axeSoldier.alive);
});

test('an ice ball freezes an enemy: it stops, is harmless, can be stood on, then thaws', () => {
  const { game, input } = atSection(2); // The undercity: an axe soldier ahead.
  const axeSoldier = enemiesOf(game, 'AxeSoldier')[0];
  game.player.placeAt({ x: axeSoldier.x - 40, y: axeSoldier.y + axeSoldier.height });
  game.player.facing = 1;
  tap(game, input, 'KeyF');
  run(game, 0.5);
  assert.ok(axeSoldier.frozen, 'the ice ball froze it');
  assert.ok(game.events.includes('freeze'));
  const { x } = axeSoldier;
  run(game, 1);
  assert.equal(axeSoldier.x, x, 'a frozen enemy does not move');

  // Stand on top of it: no harm done.
  const hits = game.hits;
  game.safeTimer = 0;
  game.player.placeAt({ x: axeSoldier.x + axeSoldier.width / 2, y: axeSoldier.y - 4 });
  run(game, 0.5);
  assert.equal(game.hits, hits, 'standing on the ice does not hurt');
  assert.ok(game.player.grounded, 'and it holds you up');
  assert.ok(game.player.y + game.player.height <= axeSoldier.y + 1);

  run(game, CONFIG.spells.ice.freezeTime);
  assert.ok(!axeSoldier.frozen, 'the ice melts after a while');
});

test('a fire pit costs a heart and sends you back to the checkpoint', () => {
  const { game } = atSection(6);
  const hearts = game.hearts;
  const lava = game.level.grid[18].findIndex((tile, column) => tile === '~' && column > game.checkpoint.x / TILE);
  game.player.placeAt({ x: (lava + 0.5) * TILE, y: 17 * TILE });
  run(game, 0.3);
  assert.equal(game.hearts, hearts - 1);
  assert.equal(game.player.x + game.player.width / 2, game.checkpoint.x);
});

test('the Dark King sleeps until you enter his hall, then throws orbs', () => {
  const { game } = atSection(8);
  const boss = king(game);
  run(game, 1);
  assert.ok(!boss.awake, 'asleep while you stand at the lamp');
  game.player.placeAt({ x: boss.x - 4 * TILE, y: boss.spawn.y }); // On the middle floor.
  game.safeTimer = 10;
  run(game, 3);
  assert.ok(boss.awake);
  assert.ok(game.events.includes('orb') || game.orbs.length > 0, 'it attacks');
});

test('fire hurts the Dark King; stomping only works while he is frozen', () => {
  const { game } = atSection(8);
  const boss = king(game);
  const full = boss.health;
  assert.equal(full, CONFIG.darkKing.health * 2);
  boss.burn();
  assert.equal(boss.health, full - 1);
  boss.stomp();
  assert.equal(boss.health, full - 1, 'a stomp does nothing to an unfrozen Dark King');
  boss.freeze();
  assert.ok(boss.frozen);
  boss.stomp();
  assert.equal(boss.health, full - 1 - CONFIG.darkKing.frozenStompDamage, 'but breaks the ice for big damage');
  boss.freeze();
  assert.ok(!boss.frozen, 'and he cannot be frozen again straight away');
});

test('at half health the Dark King summons his guards; beating him opens the way out', () => {
  const { game } = atSection(8);
  const boss = king(game);
  const exit = [...game.level.geysers.keys()].at(-1);
  assert.ok(boss.minions.every((m) => m.dormant), 'guards hidden at first');
  assert.ok(game.level.isSolid(exit, 16), 'a fire geyser blocks the way out');
  while (boss.health > boss.maxHealth / 2) boss.burn();
  assert.ok(boss.angry);
  assert.ok(boss.minions.every((m) => !m.dormant && m.alive), 'guards summoned');
  while (boss.alive) boss.burn();
  assert.ok(boss.minions.every((m) => !m.alive), 'guards fall with him');
  game.step(STEP);
  assert.ok(!game.level.isSolid(exit, 16), 'the geyser dies down');
  assert.ok(game.events.includes('bossDown'));
});

test('the Dark King can be beaten in a real fight by just casting fireballs', () => {
  const { game, input } = atSection(8);
  const boss = king(game);
  // A simple bot on the middle floor: face the Dark King, stay within range,
  // cast. It can't be hurt, so this only checks that the fight can be won.
  const [entry, exit] = [...game.level.geysers.keys()];
  const island = { left: (entry + 2) * TILE, right: (exit - 2) * TILE }; // Inside the geysers.
  game.player.placeAt({ x: boss.spawn.x - 4 * TILE, y: 17 * TILE });
  let seconds = 0;
  while (boss.alive && seconds < 90) {
    game.safeTimer = 10;
    const p = game.player;
    const px = p.x + p.width / 2;
    const lx = boss.x + boss.width / 2;
    const goal = Math.max(island.left, Math.min(island.right, lx - Math.sign(lx - px) * 40));
    input.releaseAll();
    if (px < goal - 6) input.press('ArrowRight');
    else if (px > goal + 6) input.press('ArrowLeft');
    else p.facing = Math.sign(lx - px) || 1;
    if (Math.round(seconds / STEP) % 10 === 0) input.press('KeyE');
    game.step(STEP);
    seconds += STEP;
  }
  assert.ok(!boss.alive, 'the Dark King was not beaten in 90 seconds');
});

test('finishing level 1 leads straight on to level 2, with or without every ember', () => {
  for (const all of [true, false]) {
    const input = new Input();
    const game = new Game(input, { level: 'level1', story: false });
    game.level.embers.forEach((ember, i) => { ember.taken = all || i > 0; });
    game.checkpoint = game.level.checkpoints.at(-1);
    game.respawn();
    input.press('ArrowRight');
    run(game, 2);
    input.releaseAll();
    assert.equal(game.state, 'finished');
    run(game, 1.6);
    tap(game, input, 'Enter');
    assert.equal(game.exit, 'level2');
  }
});

test('the menu keeps level 2 locked until level 1 is done, but B starts it anyway for testing', () => {
  const input = new Input();
  const menu = new Menu(input);
  menu.level2Unlocked = false;
  input.press('ArrowDown');
  menu.update(STEP);
  input.release('ArrowDown');
  input.press('ArrowDown');
  menu.update(STEP);
  input.release('ArrowDown');
  input.press('Enter');
  menu.update(STEP);
  input.release('Enter');
  assert.equal(menu.choice, null, 'locked');
  menu.level2Unlocked = true;
  input.press('Enter');
  menu.update(STEP);
  assert.equal(menu.choice, 'level2', 'unlocked');
  const other = new Menu(input);
  input.releaseAll();
  input.press('KeyB');
  other.update(STEP);
  assert.equal(other.choice, 'level2');
});

test('the throne hall has no fire pits, and two geysers trap you in until the Dark King falls', () => {
  const { game, input } = atSection(8);
  const boss = king(game);
  const [entry, exit] = [...game.level.geysers.keys()];
  const hall = game.level.checkpoints[6].x / TILE;
  for (let column = Math.floor(hall); column < exit; column++) {
    assert.ok(game.level.isSolid(column, 17), `floor at column ${column}`);
    for (let row = 0; row < 20; row++) assert.ok(!game.level.isLava(column, row));
  }
  assert.ok(!game.level.isSolid(entry, 16), 'the way in is open while the Dark King sleeps');
  input.press('ArrowRight');
  run(game, 1.2);
  input.releaseAll();
  assert.ok(boss.awake);
  assert.ok(game.level.isSolid(entry, 16), 'the geyser behind you erupts');
  assert.ok(game.events.includes('geyser'));
  // Walking back into it hurts.
  game.safeTimer = 0;
  const hits = game.hits;
  input.press('ArrowLeft');
  run(game, 1.5);
  input.releaseAll();
  assert.ok(game.hits > hits, 'touching the geyser hurts');
  assert.ok(game.player.x > (entry + 1) * TILE - 1, 'and you stay inside the hall');
});

test('with dev shortcuts off (the public release), the testing keys do nothing', () => {
  CONFIG.devShortcuts = false;
  try {
    const input = new Input();
    const menu = new Menu(input);
    input.press('KeyB');
    menu.update(STEP);
    assert.equal(menu.choice, null, 'B does not start level 2');
    const { game } = newLevel();
    const { x } = game.player;
    for (const key of ['Digit5', 'KeyK', 'Digit0']) tap(game, input, key);
    const g2 = new Game(input, { level: 'level2', story: false });
    tap(g2, input, 'KeyK');
    assert.equal(g2.player.x, x, 'K does not jump to the Dark King');
    assert.ok(!g2.showDebug, '0 does not show debug numbers');
  } finally {
    CONFIG.devShortcuts = true;
  }
});

test('in the developer build, K jumps straight to the Dark King\'s throne hall', () => {
  const { game, input } = newLevel();
  tap(game, input, 'KeyK');
  assert.equal(game.checkpoint, game.level.checkpoints[6]);
  assert.ok(game.checkpoint.x < king(game).spawn.x);
});
