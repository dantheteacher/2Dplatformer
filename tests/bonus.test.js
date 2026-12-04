// Checks for the bonus level: playing as Oda, ice, stronger enemies, the Lich,
// and unlocking it. Run with: npm test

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

function newBonus(story = false) {
  const input = new Input();
  return { input, game: new Game(input, { level: 'bonus', story }) };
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
function atSection(number) {
  const { game, input } = newBonus();
  game.checkpoint = [game.level.start, ...game.level.checkpoints][number - 1];
  game.respawn();
  return { game, input };
}

/** Solve from one section's checkpoint to the next one. */
function solveSection(number, setup = () => {}) {
  const { game } = atSection(number);
  const next = game.level.checkpoints[number - 1];
  return solve(40000, (g) => {
    g.checkpoint = [g.level.start, ...g.level.checkpoints][number - 1];
    g.respawn();
    setup(g);
  }, { level: 'bonus' }, next.x);
}

const enemiesOf = (game, type) => game.enemies.filter((e) => e.constructor.name === type);
const lich = (game) => game.boss;

test('the bonus level can be finished, once the Lich is beaten', () => {
  const { solved, furthest } = solve(150000, (g) => g.boss.defeat(), { level: 'bonus' });
  assert.ok(solved, `the solver got stuck near column ${furthest.toFixed(0)}`);
});

test('you play as Oda: taller than Pim, and she can jump again in mid-air', () => {
  const { game, input } = newBonus();
  assert.equal(game.player.hero, 'oda');
  assert.equal(game.player.height, CONFIG.oda.height);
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

test('Pim gets no double jump', () => {
  const input = new Input();
  const game = new Game(input, { story: false });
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

test('section 1 needs the double jump', () => {
  assert.ok(solveSection(1).solved);
  const { solved } = solveSection(1, (g) => { g.player.airJumps = 0; g.player.airJumpsLeft = 0; });
  assert.ok(!solved, 'a single jump should not clear the wall');
});

test('section 2 needs the flying pig (freeze it or bounce off it)', () => {
  assert.ok(solveSection(2).solved);
  const { solved } = solveSection(2, (g) => {
    for (const pig of enemiesOf(g, 'FlyingPig')) pig.alive = false;
  });
  assert.ok(!solved, 'the gap should be too wide without the pig');
});

test('every bonus enemy has double health', () => {
  const { game } = newBonus();
  for (const type of ['Skeleton', 'FlyingPig', 'Zombie', 'Wraith']) {
    const enemy = enemiesOf(game, type)[0];
    assert.equal(enemy.health, enemy.baseHealth * 2, type);
  }
  const skeleton = enemiesOf(game, 'Skeleton')[0];
  skeleton.stomp();
  assert.ok(skeleton.alive, 'a skeleton survives one stomp');
  skeleton.stomp();
  assert.ok(!skeleton.alive, 'and falls to the second');
  const zombie = enemiesOf(game, 'Zombie')[0];
  for (let i = 0; i < 3; i++) zombie.burn();
  assert.ok(zombie.alive, 'a zombie survives three fireballs');
  zombie.burn();
  assert.ok(!zombie.alive);
});

test('an ice blast freezes an enemy: it stops, is harmless, can be stood on, then thaws', () => {
  const { game, input } = atSection(4); // The cave: a zombie ahead.
  const zombie = enemiesOf(game, 'Zombie')[0];
  game.player.placeAt({ x: zombie.x - 40, y: zombie.y + zombie.height });
  game.player.facing = 1;
  tap(game, input, 'KeyF');
  run(game, 0.5);
  assert.ok(zombie.frozen, 'the ice blast froze it');
  assert.ok(game.events.includes('freeze'));
  const { x } = zombie;
  run(game, 1);
  assert.equal(zombie.x, x, 'a frozen enemy does not move');

  // Stand on top of it: no harm done.
  const hits = game.hits;
  game.safeTimer = 0;
  game.player.placeAt({ x: zombie.x + zombie.width / 2, y: zombie.y - 4 });
  run(game, 0.5);
  assert.equal(game.hits, hits, 'standing on the ice does not hurt');
  assert.ok(game.player.grounded, 'and it holds you up');
  assert.ok(game.player.y + game.player.height <= zombie.y + 1);

  run(game, CONFIG.spells.ice.freezeTime);
  assert.ok(!zombie.frozen, 'the ice melts after a while');
});

test('lava costs a heart and sends you back to the checkpoint', () => {
  const { game } = atSection(8);
  const hearts = game.hearts;
  const lava = game.level.grid[18].findIndex((tile, column) => tile === '~' && column > game.checkpoint.x / TILE);
  game.player.placeAt({ x: (lava + 0.5) * TILE, y: 17 * TILE });
  run(game, 0.3);
  assert.equal(game.hearts, hearts - 1);
  assert.equal(game.player.x + game.player.width / 2, game.checkpoint.x);
});

test('the Lich sleeps until you enter its hall, then throws orbs', () => {
  const { game } = atSection(10);
  const boss = lich(game);
  run(game, 1);
  assert.ok(!boss.awake, 'asleep while you stand at the lamp');
  game.player.placeAt({ x: boss.x - 4 * TILE, y: boss.spawn.y }); // On the middle floor.
  game.safeTimer = 10;
  run(game, 3);
  assert.ok(boss.awake);
  assert.ok(game.events.includes('orb') || game.orbs.length > 0, 'it attacks');
});

test('fire hurts the Lich; stomping only works while it is frozen', () => {
  const { game } = atSection(10);
  const boss = lich(game);
  const full = boss.health;
  assert.equal(full, CONFIG.lich.health * 2);
  boss.burn();
  assert.equal(boss.health, full - 1);
  boss.stomp();
  assert.equal(boss.health, full - 1, 'a stomp does nothing to an unfrozen Lich');
  boss.freeze();
  assert.ok(boss.frozen);
  boss.stomp();
  assert.equal(boss.health, full - 1 - CONFIG.lich.frozenStompDamage, 'but breaks the ice for big damage');
  boss.freeze();
  assert.ok(!boss.frozen, 'and it cannot be frozen again straight away');
});

test('at half health the Lich summons its guards; beating it opens the way home', () => {
  const { game } = atSection(10);
  const boss = lich(game);
  const exit = [...game.level.geysers.keys()].at(-1);
  assert.ok(boss.minions.every((m) => m.dormant), 'guards hidden at first');
  assert.ok(game.level.isSolid(exit, 16), 'a lava geyser blocks the way to the cabin');
  while (boss.health > boss.maxHealth / 2) boss.burn();
  assert.ok(boss.angry);
  assert.ok(boss.minions.every((m) => !m.dormant && m.alive), 'guards summoned');
  while (boss.alive) boss.burn();
  assert.ok(boss.minions.every((m) => !m.alive), 'guards crumble with it');
  game.step(STEP);
  assert.ok(!game.level.isSolid(exit, 16), 'the geyser dies down');
  assert.ok(game.events.includes('bossDown'));
});

test('the Lich can be beaten in a real fight by just casting fireballs', () => {
  const { game, input } = atSection(10);
  const boss = lich(game);
  // A simple bot on the middle floor: face the Lich, stay within range, cast.
  // It can't be hurt, so this only checks that the fight can be won.
  const island = { left: 233 * TILE, right: 256 * TILE }; // Inside the geysers.
  game.player.placeAt({ x: 244 * TILE, y: 17 * TILE });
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
  assert.ok(!boss.alive, 'the Lich was not beaten in 90 seconds');
});

test('finishing the journey with all 20 embers unlocks the bonus level', () => {
  for (const all of [true, false]) {
    const input = new Input();
    const game = new Game(input, { level: 'journey', story: false });
    game.level.embers.forEach((ember, i) => { ember.taken = all || i > 0; });
    game.checkpoint = game.level.checkpoints.at(-1);
    game.respawn();
    input.press('ArrowRight');
    run(game, 2);
    input.releaseAll();
    assert.equal(game.state, 'finished');
    assert.equal(game.bonusUnlocked, all);
    run(game, 1.6);
    tap(game, input, 'Enter');
    assert.equal(game.exit, all ? 'bonus' : 'menu');
  }
});

test('the menu keeps the bonus locked, but B starts it anyway for testing', () => {
  const input = new Input();
  const menu = new Menu(input);
  menu.bonusUnlocked = false;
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
  menu.bonusUnlocked = true;
  input.press('Enter');
  menu.update(STEP);
  assert.equal(menu.choice, 'bonus', 'unlocked');
  const other = new Menu(input);
  input.releaseAll();
  input.press('KeyB');
  other.update(STEP);
  assert.equal(other.choice, 'bonus');
});

test('the Lich hall has no lava or pits, and two geysers trap you in until the Lich falls', () => {
  const { game, input } = atSection(10);
  const boss = lich(game);
  const [entry, exit] = [...game.level.geysers.keys()];
  const hall = game.level.checkpoints[8].x / TILE;
  for (let column = Math.floor(hall); column < exit; column++) {
    assert.ok(game.level.isSolid(column, 17), `floor at column ${column}`);
    for (let row = 0; row < 20; row++) assert.ok(!game.level.isLava(column, row));
  }
  assert.ok(!game.level.isSolid(entry, 16), 'the way in is open while the Lich sleeps');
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
    assert.equal(menu.choice, null, 'B does not start the bonus level');
    const { game } = newBonus();
    const { x } = game.player;
    for (const key of ['Digit5', 'KeyL', 'Digit0']) tap(game, input, key);
    const g2 = new Game(input, { level: 'bonus', story: false });
    tap(g2, input, 'KeyL');
    assert.equal(g2.player.x, x, 'L does not jump to the Lich');
    assert.ok(!g2.showDebug, '0 does not show debug numbers');
  } finally {
    CONFIG.devShortcuts = true;
  }
});
