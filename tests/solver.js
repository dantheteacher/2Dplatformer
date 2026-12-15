// solver.js - checks that a level can actually be finished.
//
// It plays the real game by trying different key presses and always continuing
// from the most promising position found so far (a "best-first search").

import { Game } from '../src/game.js';
import { Input } from '../src/input.js';
import { CONFIG } from '../src/config.js';
import { Fireball } from '../src/entities/fireball.js';

const MOVES = [
  ['ArrowRight'], ['ArrowRight', 'Space'], [], ['Space'], ['ArrowLeft'], ['ArrowLeft', 'Space'],
  ['KeyE'], ['ArrowRight', 'KeyE'], ['ArrowRight', 'KeyW'], // Spells: fireball, slow time (held).
  ['KeyF'], ['ArrowRight', 'KeyF'], ['ArrowRight', 'Space', 'KeyF'], // Ice ball (grown-up Elle only).
];

// Game values that change while playing, besides the objects saved below.
const GAME_FIELDS = ['safeTimer', 'hearts', 'fireballCooldown', 'iceCooldown', 'slowing', 'slowMeter'];
const STEPS_PER_MOVE = 12; // Each choice is held for a tenth of a second.

const save = (game) => ({
  player: { ...game.player },
  platforms: game.platforms.map((platform) => ({ ...platform })),
  enemies: game.enemies.map((enemy) => ({ ...enemy })),
  switches: game.level.switches.map((sw) => ({ ...sw })),
  fireballs: game.fireballs.map((fireball) => ({ ...fireball })),
  fields: Object.fromEntries(GAME_FIELDS.map((name) => [name, game[name]])),
});

function load(game, saved) {
  Object.assign(game.player, saved.player);
  game.platforms.forEach((platform, i) => Object.assign(platform, saved.platforms[i]));
  game.enemies.forEach((enemy, i) => Object.assign(enemy, saved.enemies[i]));
  game.level.switches.forEach((sw, i) => Object.assign(sw, saved.switches[i]));
  game.fireballs = saved.fireballs.map((f) => Object.assign(Object.create(Fireball.prototype), f));
  game.orbs = [];
  Object.assign(game, saved.fields);
}

/** Positions this similar count as "already tried". */
function keyFor({ player, platforms, enemies, switches, fields }) {
  const phases = platforms
    .filter((p) => Math.abs(p.x - player.x) < 400)
    .map((p) => Math.round((p.time % p.period) * 4));
  const nearbyEnemies = enemies
    .filter((e) => Math.abs(e.x - player.x) < 300)
    .map((e) => `${e.alive}${e.winged ?? ''}${e.health}${e.frozenTimer > 0}${Math.round(e.x / 32)},${Math.round(e.y / 32)}`);
  const timers = [
    ...switches.map((sw) => Math.round(sw.timer * 4)),
    // Waiting for the slow-time meter to refill must count as progress.
    fields.slowing, Math.round(fields.slowMeter * 2),
  ];
  return [
    Math.round(player.x / 8), Math.round(player.y / 8),
    Math.round(player.vx / 70), Math.round(player.vy / 100), player.grounded, player.airJumpsLeft, ...phases, ...nearbyEnemies, ...timers,
  ].join();
}

/** The slow-time meter has something left, and a plate is close by or a gate is open. */
function slowUseful(game, { player, fields, switches }) {
  const ready = fields.slowMeter > 0;
  const plateNear = game.level.switches.some((sw) => sw.plates
    .some(({ column }) => Math.abs(column * CONFIG.tile - player.x) < 100));
  const gateOpen = switches.some((sw) => sw.timer > 0);
  return ready && (plateNear || gateOpen);
}

function enemyNear({ player, enemies }) {
  return enemies.some((e) => e.alive && Math.abs(e.x - player.x) < 250);
}

/**
 * Returns { solved, furthest } where furthest is in tiles. With `untilX`, it
 * counts as solved once the player gets that far right (in pixels).
 * `setup` can change the game first, for example to take away an ability and
 * prove that a section can't be finished without it.
 */
export function solve(maxTries = 60000, setup = () => {}, options = {}, untilX = Infinity) {
  const input = new Input();
  const game = new Game(input, { story: false, ...options });
  setup(game);
  const seen = new Set();
  let furthest = 0;
  let open = [save(game)];

  for (let tries = 0; tries < maxTries && open.length > 0; tries++) {
    // Take the position furthest to the right.
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].player.x > open[best].player.x) best = i;
    }
    const [from] = open.splice(best, 1);

    for (const keys of MOVES) {
      // Only try a spell where it could make a difference, to keep the search small.
      if (keys.includes('KeyE') && !enemyNear(from)) continue;
      if (keys.includes('KeyF') && !(game.hasIce && enemyNear(from))) continue;
      if (keys.includes('KeyW') && !slowUseful(game, from)) continue;
      load(game, from);
      input.releaseAll();
      input.justPressed.clear();
      keys.forEach((key) => input.press(key));
      // A fall into a pit or a hit from an enemy ends this attempt.
      const hits = game.hits;
      let fell = false;
      for (let i = 0; i < STEPS_PER_MOVE && !fell; i++) {
        game.step(CONFIG.loop.step);
        fell = game.player.y > game.level.height || game.hits > hits;
      }
      if (fell) continue;

      if (game.player.x / CONFIG.tile > furthest) {
        furthest = game.player.x / CONFIG.tile;
        if (process.env.SOLVER_DEBUG) {
          console.log(furthest.toFixed(1), game.enemies.filter((e) => e.alive && Math.abs(e.x - game.player.x) < 300)
            .map((e) => `${e.constructor.name}:${e.health}@${(e.x / 16).toFixed(1)}`).join(' '));
        }
      }
      if (game.reachedGoal || game.player.x >= untilX) return { solved: true, furthest };
      const state = save(game);
      const key = keyFor(state);
      if (!seen.has(key)) {
        seen.add(key);
        open.push(state);
      }
    }
  }
  return { solved: false, furthest };
}
