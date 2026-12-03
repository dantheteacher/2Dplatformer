// game.js - owns the world and decides what happens each step.

import { CONFIG } from './config.js';
import { Camera } from './camera.js';
import { createLevel } from './level.js';
import { Player } from './entities/player.js';
import { Fireball } from './entities/fireball.js';
import { moveX } from './physics.js';
import { drawBackground } from './sprites.js';
import { drawBanner, drawDebug, drawHud, drawPause, drawWorldLabels } from './ui.js';

const SPELLS = CONFIG.spells;

export class Game {
  constructor(input) {
    this.input = input;
    this.level = createLevel();
    this.platforms = this.level.platforms;
    this.enemies = this.level.enemies;
    this.player = new Player();
    this.camera = new Camera(this.level);

    this.state = 'playing'; // 'playing', 'paused', or 'finished' (at the cabin)
    this.time = 0; // Seconds of play, for animations such as chimney smoke.
    this.checkpoint = this.level.start;
    this.reachedGoal = false;
    this.leftoverTime = 0; // Real time not yet turned into physics steps.
    this.showDebug = false;
    this.muted = false; // main.js reads this and tells the music.
    this.safeTimer = 0; // While above 0, enemies can't hurt the player.
    this.hearts = CONFIG.player.hearts;
    this.hits = 0; // Hearts lost so far, from pits or enemies (the tests use this).
    this.banner = null; // A short message across the screen: { text, timer }.

    // Spells
    this.fireballs = [];
    this.fireballCooldown = 0;
    this.slowing = false; // True while time is slowed.
    this.slowMeter = SPELLS.slow.meter; // Seconds of slow motion left.
    this.frameTime = 1 / 60; // Smoothed, for the fps readout.

    this.respawn();
  }

  // --- Time -----------------------------------------------------------------

  /**
   * Fixed timestep: however long this frame took, physics runs in equal slices
   * of CONFIG.loop.step. A 30 Hz and a 144 Hz screen therefore run exactly the
   * same simulation. Time that does not fill a slice is kept for next frame.
   */
  advance(frameSeconds) {
    this.frameTime += (frameSeconds - this.frameTime) * 0.05;

    const { step, maxFrame } = CONFIG.loop;
    this.leftoverTime += Math.min(frameSeconds, maxFrame);
    while (this.leftoverTime >= step) {
      this.step(step);
      this.leftoverTime -= step;
    }
  }

  /** One physics step. */
  step(dt) {
    if (this.input.pressed('debug')) this.showDebug = !this.showDebug;
    if (this.input.pressed('mute')) this.muted = !this.muted;
    if (this.input.pressed('pause') && this.state !== 'finished') {
      this.state = this.state === 'paused' ? 'playing' : 'paused';
    }
    this.checkSectionKeys();
    if (this.input.pressed('restart')) {
      this.state = 'playing';
      this.respawn();
    } else if (this.state === 'playing') {
      this.updateWorld(dt);
    } else if (this.state === 'finished') {
      this.time += dt;
      this.player.celebrate(dt, this.level);
      this.camera.update(dt, this.player);
    }
    this.input.endStep();
  }

  /**
   * Pim always moves at normal speed. Everything else uses "world time",
   * which runs slower while the slow-motion spell is on.
   */
  updateWorld(dt) {
    this.time += dt;
    if (this.banner && (this.banner.timer -= dt) <= 0) this.banner = null;
    this.updateSpells(dt);
    const worldDt = dt * this.timeScale;

    // Platforms move first, so the player can be carried by them.
    for (const platform of this.platforms) platform.update(worldDt, dt);
    this.player.update(dt, this.input, this.level, this.platforms);
    this.level.update(worldDt, this.player);
    for (const enemy of this.enemies) enemy.update(worldDt, this.level, this.player);
    for (const fireball of this.fireballs) fireball.update(dt, this.level);
    this.checkFireballs();
    this.safeTimer -= dt;
    this.checkEnemies();
    this.updateCheckpoint();
    if (this.player.y > this.level.height + 40) this.fellInPit();
    this.camera.update(dt, this.player);
  }

  /** 1 normally, smaller while time is slowed. */
  get timeScale() {
    return this.slowing ? SPELLS.slow.scale : 1;
  }

  // --- Spells ---------------------------------------------------------------

  updateSpells(dt) {
    this.fireballCooldown -= dt;
    if (this.input.pressed('fireball')) this.castFireball();

    this.updateSlow(dt);
  }

  /**
   * Slow time works only while the key is held. Holding drains the meter;
   * letting go stops it at once and the meter slowly refills. When the meter
   * runs dry it stops too, and must refill a little before it works again.
   */
  updateSlow(dt) {
    const { meter, refill, minToStart } = SPELLS.slow;
    const enough = this.slowing ? this.slowMeter > 0 : this.slowMeter >= minToStart;
    this.slowing = this.input.held('slow') && enough && this.canSlow();
    if (this.slowing) this.slowMeter = Math.max(0, this.slowMeter - dt);
    else this.slowMeter = Math.min(meter, this.slowMeter + refill * dt);
  }

  /** Always true in the game; the tests switch it off to prove a point. */
  canSlow() {
    return true;
  }

  castFireball() {
    if (this.fireballCooldown > 0) return;
    if (this.fireballs.length >= SPELLS.fireball.maxOnScreen) return;
    const p = this.player;
    const x = p.facing > 0 ? p.x + p.width : p.x;
    this.fireballs.push(new Fireball(x, p.y + p.height / 2, p.facing));
    this.fireballCooldown = SPELLS.fireball.cooldown;
  }

  /** A fireball that touches an enemy burns it and goes out. */
  checkFireballs() {
    for (const fireball of this.fireballs) {
      for (const enemy of this.enemies) {
        if (fireball.alive && enemy.active && overlaps(fireball, enemy)) {
          enemy.burn();
          fireball.alive = false;
        }
      }
    }
    this.fireballs = this.fireballs.filter((fireball) => fireball.alive);
  }

  /**
   * Testing shortcut: keys 1 to 9 jump to the start of that section. Section 1
   * starts at the start marker, and every later one starts at its checkpoint.
   */
  checkSectionKeys() {
    const starts = [this.level.start, ...this.level.checkpoints];
    starts.forEach((point, i) => {
      if (!this.input.pressed(`section${i + 1}`)) return;
      this.checkpoint = point;
      this.reachedGoal = false;
      this.hearts = CONFIG.player.hearts;
      this.slowMeter = SPELLS.slow.meter;
      this.state = 'playing';
      this.respawn();
    });
  }

  // --- Rules ----------------------------------------------------------------

  pause() {
    if (this.state === 'playing') this.state = 'paused';
  }

  /** Remember the furthest checkpoint the player has passed. */
  updateCheckpoint() {
    for (const point of this.level.checkpoints) {
      if (point.x > this.checkpoint.x && this.player.x >= point.x) {
        this.checkpoint = point;
      }
    }
    // Reaching the cabin door ends the level with a celebration.
    const middle = this.player.x + this.player.width / 2;
    if (!this.reachedGoal && middle >= this.level.goal.x) {
      this.reachedGoal = true;
      this.state = 'finished';
      this.player.startCelebrating(this.level.goal);
    }
  }

  /**
   * Stomp or get hurt. It counts as a stomp when the player is falling and their
   * feet were above the enemy's middle one step ago, so it is fair even when
   * landing on the very edge of its head. Any other touch hurts.
   */
  checkEnemies() {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (!enemy.active || !overlaps(p, enemy)) continue;
      const feetBefore = p.prevY + p.height;
      const enemyMiddle = enemy.prevY + enemy.height / 2;
      if (p.vy > 0 && feetBefore <= enemyMiddle) {
        enemy.stomp();
        p.bounceOff(enemy, this.input.held('jump'));
        continue;
      }
      // Zombies are solid: push the player back out, even while blinking.
      const away = p.x + p.width / 2 < enemy.x + enemy.width / 2 ? -1 : 1;
      if (enemy.blocksPlayer) {
        const target = away < 0 ? enemy.x - p.width : enemy.x + enemy.width;
        moveX(p, target - p.x, this.level);
      }
      if (this.safeTimer <= 0) {
        this.hurt(away);
        return;
      }
    }
  }

  /** Lose a heart and get knocked away from the enemy (`away` is -1 or 1). */
  hurt(away = -this.player.facing) {
    this.loseHeart();
    if (this.hearts === CONFIG.player.hearts) return; // Ran out: already respawned.
    const p = this.player;
    p.leaveGround();
    p.vx = away * CONFIG.player.knockbackX;
    p.vy = -CONFIG.player.knockbackY;
    this.safeTimer = CONFIG.player.hurtTime;
  }

  fellInPit() {
    this.loseHeart();
    if (this.hearts < CONFIG.player.hearts) this.respawn();
  }

  /** At zero hearts the whole level starts again from the beginning. */
  loseHeart() {
    this.hits++;
    this.hearts--;
    if (this.hearts <= 0) this.restartLevel();
  }

  restartLevel() {
    this.hearts = CONFIG.player.hearts;
    this.checkpoint = this.level.start;
    this.reachedGoal = false;
    this.slowMeter = SPELLS.slow.meter;
    this.respawn();
    this.banner = { text: 'Out of hearts! Back to the start', timer: 2.5 };
  }

  /** Back to the last checkpoint, with the world reset to how it started. */
  respawn() {
    this.reachedGoal = false;
    this.player.placeAt(this.checkpoint);
    for (const enemy of this.enemies) enemy.reset();
    this.level.reset();
    this.fireballs = [];
    this.slowing = false;
    this.safeTimer = CONFIG.player.safeTime;
    this.camera.snapTo(this.player);
  }

  // --- Drawing --------------------------------------------------------------

  draw(ctx) {
    // We are usually part-way between two physics steps. Blending the previous
    // and current positions by this amount makes motion smooth on any screen.
    const blend = this.state === 'paused' ? 1 : this.leftoverTime / CONFIG.loop.step;
    const view = this.camera.view(blend);

    drawBackground(ctx, view);

    this.level.draw(ctx, view, this.checkpoint, this.reachedGoal, this.time);
    drawWorldLabels(ctx, view, this.level.labels);
    for (const platform of this.platforms) platform.draw(ctx, view, blend);
    for (const enemy of this.enemies) {
      if (enemy.visible) enemy.draw(ctx, view, blend);
    }
    for (const fireball of this.fireballs) fireball.draw(ctx, view, blend);
    // Blink while enemies can't hurt you.
    const blink = this.safeTimer > 0 && Math.floor(this.safeTimer * 10) % 2 === 0;
    if (!blink) this.player.draw(ctx, view, blend);

    // A blue tint shows that time is slowed.
    if (this.slowing) {
      ctx.fillStyle = 'rgba(80, 140, 255, 0.12)';
      ctx.fillRect(0, 0, CONFIG.screen.width, CONFIG.screen.height);
    }
    drawHud(ctx, this);
    if (this.banner) drawBanner(ctx, this.banner.text);
    if (this.state === 'finished') {
      drawBanner(ctx, 'Pim made it home safe! Tutorial complete.    Press 1 to play again', 50);
    }
    if (this.showDebug) drawDebug(ctx, this);
    if (this.state === 'paused') drawPause(ctx);
  }
}

/** Do two boxes touch? */
function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
}
