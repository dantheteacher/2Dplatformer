// game.js - owns the world and decides what happens each step.

import { CONFIG } from './config.js';
import { Camera } from './camera.js';
import { createLevel } from './level.js';
import { Follower, Player } from './entities/player.js';
import { Fireball } from './entities/fireball.js';
import { moveX } from './physics.js';
import { drawBackground } from './sprites.js';
import { drawBanner, drawBossBar, drawDebug, drawHud, drawPause, drawWorldLabels } from './ui.js';
import { Dialogue } from './dialogue.js';
import { Particles } from './particles.js';
import { TUTORIAL } from './levels/tutorial.js';
import { JOURNEY, STORY as JOURNEY_STORY } from './levels/journey.js';
import { BONUS, BONUS_STORY } from './levels/bonus.js';
import { unlockBonus } from './progress.js';

const SPELLS = CONFIG.spells;
const LEVELS = { tutorial: TUTORIAL, journey: JOURNEY, bonus: BONUS };
const STORY = { ...JOURNEY_STORY, ...BONUS_STORY };

export class Game {
  /**
   * `level` is 'tutorial', 'journey' or 'bonus'. `story: false` skips all
   * dialogue, which the tests use so they don't have to press through it.
   */
  constructor(input, { level = 'tutorial', story = true } = {}) {
    this.input = input;
    this.levelName = level;
    this.data = LEVELS[level];
    this.level = createLevel(this.data);
    this.platforms = this.level.platforms;
    this.enemies = this.level.enemies;
    this.boss = this.enemies.find((enemy) => enemy.isBoss) ?? null;
    this.player = new Player(this.data.hero ?? 'pim');
    this.hasIce = this.player.hero === 'oda'; // Only Oda knows the ice blast.
    this.follower = this.data.follower ? new Follower() : null; // Pim, behind Oda.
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
    this.exit = null; // main.js watches this: 'menu', 'journey' or 'bonus' to switch screens.
    this.bonusUnlocked = false; // Set when the journey ends with every ember found.
    // Things that happened this frame, such as 'jump' or 'ember'. main.js plays
    // a sound for each and empties the list. The game itself makes no sound,
    // which keeps it simple to test.
    this.events = [];
    this.particles = new Particles();
    this.openGates = 0; // To notice when a gate opens.

    // Story
    this.storyOn = story;
    this.dialogue = null; // The open Dialogue, if any. The world waits while it is open.
    this.storyPlayed = new Set(); // Story beats already shown (never repeated).
    this.afterDialogue = null; // Something to do when the open dialogue closes.
    this.sunrise = 0; // 0 to 1: the sky brightens after the journey ends.

    // Spells
    this.fireballs = []; // Fireballs and ice blasts in flight.
    this.fireballCooldown = 0;
    this.iceCooldown = 0;
    this.orbs = []; // The Lich's dark orbs.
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
    if (this.dialogue) {
      this.updateDialogue(dt);
    } else if (this.input.pressed('restart')) {
      this.state = 'playing';
      this.respawn();
    } else if (this.state === 'playing') {
      this.updateWorld(dt);
    } else if (this.state === 'finished') {
      this.time += dt;
      this.particles.update(dt);
      this.sunrise = Math.min(1, this.sunrise + dt / 4);
      this.player.celebrate(dt, this.level);
      this.follower?.cheer(dt);
      this.camera.update(dt, this.player);
      // A short wait first, so a key mashed during the dialogue doesn't skip the ending.
      this.finishedTime = (this.finishedTime ?? 0) + dt;
      if (this.finishedTime > 1.5 && this.input.pressed('confirm')) {
        const next = { tutorial: 'journey', journey: this.bonusUnlocked ? 'bonus' : 'menu' };
        this.exit = next[this.levelName] ?? 'menu';
      }
    } else if (this.state === 'paused' && this.input.pressed('confirm')) {
      this.exit = 'menu';
    }
    this.input.endStep();
  }

  // --- Story ----------------------------------------------------------------

  updateDialogue(dt) {
    this.dialogue.update(dt, this.input);
    if (!this.dialogue.done) return;
    this.dialogue = null;
    if (this.afterDialogue) this.afterDialogue();
    this.afterDialogue = null;
  }

  /** Open a story beat's dialogue (once), then do `then` when it closes. */
  playStory(id, then = null) {
    if (!this.storyOn || this.storyPlayed.has(id)) {
      if (then) then();
      return;
    }
    this.storyPlayed.add(id);
    this.dialogue = new Dialogue(STORY[id]);
    this.afterDialogue = then;
  }

  /** Story beats play when the player is near the start of their section. */
  checkStoryTriggers() {
    const middle = this.player.x + this.player.width / 2;
    for (const trigger of this.level.storyTriggers) {
      if (middle >= trigger.x - 32 && middle <= trigger.x + 64) this.playStory(trigger.id);
    }
  }

  /** Touching an ember collects it. Embers stay collected after respawning. */
  collectEmbers() {
    const p = this.player;
    for (const ember of this.level.embers) {
      if (ember.taken) continue;
      const near = Math.abs(p.x + p.width / 2 - ember.x) < 9
        && Math.abs(p.y + p.height / 2 - ember.y) < 14;
      if (near) {
        ember.taken = true;
        this.emit('ember');
        this.particles.burst(ember.x, ember.y, 10, '#ffd36b', 60, 40);
      }
    }
  }

  get embersTaken() {
    return this.level.embers.filter((ember) => ember.taken).length;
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
    this.player.update(dt, this.input, this.level, [...this.platforms, ...this.icePlatforms()]);
    this.noticePlayerMoves();
    this.follower?.record(this.player);
    const platesWereUp = this.level.switches.map((sw) => sw.timer <= 0);
    this.level.update(worldDt, this.player);
    if (this.level.switches.some((sw, i) => platesWereUp[i] && sw.timer > 0)) this.emit('plate');
    this.particles.update(dt);
    for (const enemy of this.enemies) enemy.update(worldDt, this.level, this.player);
    this.collectBossActions();
    for (const fireball of this.fireballs) fireball.update(dt, this.level);
    for (const orb of this.orbs) orb.update(worldDt, this.level);
    this.checkFireballs();
    this.safeTimer -= dt;
    this.checkEnemies();
    this.checkOrbs();
    this.noticeBoss();
    this.noticeGates();
    this.collectEmbers();
    this.updateCheckpoint();
    this.checkStoryTriggers();
    if (this.player.y > this.level.height + 40 || this.level.touchesLava(this.player)) this.fellInPit();
    this.checkGeysers();
    this.camera.update(dt, this.player);
  }

  emit(event) {
    this.events.push(event);
    if (this.events.length > 50) this.events.shift(); // Nobody listening (tests): keep it small.
  }

  /** Turn the player's jumps and landings into sounds and dust. */
  noticePlayerMoves() {
    const p = this.player;
    if (p.jumped) this.emit('jump');
    if (p.doubleJumped) {
      this.emit('doubleJump');
      this.particles.burst(p.x + p.width / 2, p.y + p.height, 8, '#bfeaff', 50, 30);
    }
    p.doubleJumped = false;
    if (p.landed) this.particles.burst(p.x + p.width / 2, p.y + p.height, 5, '#8d86b8', 40, 60);
    p.jumped = false;
    p.landed = false;
  }

  /** A gate that opens (all its enemies beaten) gets a fanfare. */
  noticeGates() {
    const open = [...this.level.gates.keys()].filter((c) => this.level.isGateOpen(c)).length;
    if (open > this.openGates) this.emit('gate');
    this.openGates = open;
  }

  /** The zone the player is in, so main.js can pick the music. */
  get zone() {
    const column = Math.floor((this.player.x + this.player.width / 2) / CONFIG.tile);
    return this.level.zones[Math.max(0, Math.min(column, this.level.columns - 1))];
  }

  /** 1 normally, smaller while time is slowed. */
  get timeScale() {
    return this.slowing ? SPELLS.slow.scale : 1;
  }

  // --- Spells ---------------------------------------------------------------

  updateSpells(dt) {
    this.fireballCooldown -= dt;
    this.iceCooldown -= dt;
    if (this.input.pressed('fireball')) this.castFireball();
    if (this.input.pressed('ice') && this.hasIce) this.castIce();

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
    const wasSlowing = this.slowing;
    this.slowing = this.input.held('slow') && enough && this.canSlow();
    if (this.slowing && !wasSlowing) this.emit('slow');
    if (this.slowing) this.slowMeter = Math.max(0, this.slowMeter - dt);
    else this.slowMeter = Math.min(meter, this.slowMeter + refill * dt);
  }

  /** Always true in the game; the tests switch it off to prove a point. */
  canSlow() {
    return true;
  }

  castFireball() {
    if (this.fireballCooldown > 0) return;
    if (this.fireballs.filter((f) => f.burning).length >= SPELLS.fireball.maxOnScreen) return;
    const p = this.player;
    const x = p.facing > 0 ? p.x + p.width : p.x;
    this.fireballs.push(new Fireball(x, p.y + p.height / 2, p.facing));
    this.fireballCooldown = SPELLS.fireball.cooldown;
    this.emit('fireball');
  }

  /** Oda's ice blast: like a fireball, but it freezes instead of burning. */
  castIce() {
    if (this.iceCooldown > 0) return;
    const ice = SPELLS.ice;
    if (this.fireballs.filter((f) => f.burning && f.kind === 'ice').length >= ice.maxOnScreen) return;
    const p = this.player;
    const x = p.facing > 0 ? p.x + p.width : p.x;
    this.fireballs.push(new Fireball(x, p.y + p.height / 2, p.facing, 'ice'));
    this.iceCooldown = ice.cooldown;
    this.emit('ice');
  }

  /**
   * A fireball that touches an enemy burns it and goes out. An ice blast
   * freezes it instead. Either one also cancels out a Lich orb.
   */
  checkFireballs() {
    for (const fireball of this.fireballs) {
      for (const enemy of this.enemies) {
        if (!fireball.burning || !enemy.active || !overlaps(fireball, enemy)) continue;
        fireball.fizzle();
        const middle = [fireball.x + 3, fireball.y + 3];
        if (fireball.kind === 'ice') {
          enemy.freeze();
          this.emit('freeze');
          this.particles.burst(...middle, 10, '#bfeaff', 60);
        } else {
          enemy.burn();
          this.emit('burn');
          this.particles.burst(...middle, 8, '#ff7a2f', 70);
        }
      }
      for (const orb of this.orbs) {
        if (fireball.burning && orb.alive && overlaps(fireball, orb)) {
          fireball.fizzle();
          orb.alive = false;
          this.emit('fizzle');
          this.particles.burst(orb.x + 3, orb.y + 3, 6, '#7dff9a', 50);
        }
      }
    }
    this.fireballs = this.fireballs.filter((fireball) => fireball.alive);
  }

  /** Frozen enemies are blocks of ice you can stand on (except the Lich). */
  icePlatforms() {
    return this.enemies
      .filter((enemy) => enemy.alive && enemy.frozen && !enemy.isBoss)
      .map((enemy) => ({
        x: enemy.x - 1, y: enemy.y - 1, width: enemy.width + 2,
        prevX: enemy.x - 1, prevY: enemy.y - 1, vx: 0, vy: 0, frozenEnemy: enemy,
      }));
  }

  /** The Lich throws orbs and makes noises: pick them up from it here. */
  collectBossActions() {
    for (const enemy of this.enemies) {
      if (enemy.shots?.length) this.orbs.push(...enemy.shots.splice(0));
      if (enemy.events?.length) enemy.events.splice(0).forEach((event) => this.emit(event));
    }
  }

  /** An orb that touches the player hurts like an enemy, then vanishes. */
  checkOrbs() {
    const p = this.player;
    for (const orb of this.orbs) {
      if (!orb.alive || !overlaps(p, orb)) continue;
      orb.alive = false;
      if (this.safeTimer <= 0) {
        this.hurt(orb.vx < 0 ? -1 : 1);
        break;
      }
    }
    this.orbs = this.orbs.filter((orb) => orb.alive);
  }

  /** Touching an erupting geyser hurts and throws you back into the hall. */
  checkGeysers() {
    const column = this.level.touchingGeyser(this.player);
    if (column < 0 || this.safeTimer > 0) return;
    const middle = this.player.x + this.player.width / 2;
    this.hurt(middle < (column + 0.5) * CONFIG.tile ? -1 : 1);
  }

  /** The Lich wakes (the geysers erupt), and later falls (they die down). */
  noticeBoss() {
    if (!this.boss) return;
    if (this.boss.awake && !this.bossWoke) {
      this.bossWoke = true;
      this.emit('geyser');
    }
    if (this.boss.alive || this.bossBeaten) return;
    this.bossBeaten = true;
    this.orbs = [];
    this.emit('bossDown');
    this.particles.burst(this.boss.x + 8, this.boss.y + 12, 30, '#7dff9a', 90, 20);
    this.banner = { text: 'The Lich is defeated! The way home is open.', timer: 3 };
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
        this.emit('lamp');
        this.particles.burst(point.x, point.y - 32, 12, '#ffe08a', 50, 20);
      }
    }
    // Reaching the goal ends the level: at the cabin door Pim celebrates
    // straight away; at Oda they talk first, then the sun rises.
    const middle = this.player.x + this.player.width / 2;
    const stopAt = this.level.goalType === 'oda' ? this.level.goal.x - 20 : this.level.goal.x;
    if (!this.reachedGoal && middle >= stopAt) {
      this.reachedGoal = true;
      const finish = () => {
        this.state = 'finished';
        this.banner = null;
        this.emit('win');
        this.player.startCelebrating({ x: stopAt });
        // Every ember found on the journey unlocks the bonus level.
        const { embers } = this.level;
        if (this.levelName === 'journey' && embers.length > 0 && this.embersTaken === embers.length) {
          this.bonusUnlocked = true;
          unlockBonus();
        }
      };
      const endStory = this.level.goalType === 'oda' ? 'oda' : this.data.endStory;
      if (endStory) this.playStory(endStory, finish);
      else finish();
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
      const fromAbove = p.vy > 0 && feetBefore <= enemyMiddle;
      // A frozen enemy can't hurt you. (Only the Lich can be stomped while frozen.)
      if (enemy.frozen && !(enemy.isBoss && fromAbove)) continue;
      if (fromAbove && enemy.stompable) {
        enemy.stomp();
        p.bounceOff(enemy, this.input.held('jump'));
        this.emit('stomp');
        this.particles.burst(enemy.x + enemy.width / 2, enemy.y, 6, '#e8e4d8', 50);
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
    this.emit('hurt');
    this.hits++;
    this.hearts--;
    if (this.hearts <= 0) this.restartLevel();
  }

  restartLevel() {
    this.hearts = CONFIG.player.hearts;
    this.checkpoint = this.level.start;
    this.reachedGoal = false;
    this.slowMeter = SPELLS.slow.meter;
    for (const ember of this.level.embers) ember.taken = false;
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
    this.orbs = [];
    this.bossBeaten = false;
    this.bossWoke = false;
    this.follower?.clear();
    this.slowing = false;
    this.particles.clear();
    this.openGates = [...this.level.gates.keys()].filter((c) => this.level.isGateOpen(c)).length;
    this.safeTimer = CONFIG.player.safeTime;
    this.camera.snapTo(this.player);
  }

  // --- Drawing --------------------------------------------------------------

  draw(ctx) {
    // We are usually part-way between two physics steps. Blending the previous
    // and current positions by this amount makes motion smooth on any screen.
    const blend = this.state === 'paused' ? 1 : this.leftoverTime / CONFIG.loop.step;
    const view = this.camera.view(blend);

    const middleColumn = Math.floor((view.x + CONFIG.screen.width / 2) / CONFIG.tile);
    const zone = this.level.zones[Math.min(middleColumn, this.level.columns - 1)];
    drawBackground(ctx, view, zone, this.time, this.sunrise);

    this.level.draw(ctx, view, this.checkpoint, this.reachedGoal, this.time);
    drawWorldLabels(ctx, view, this.level.labels);
    for (const platform of this.platforms) platform.draw(ctx, view, blend);
    for (const enemy of this.enemies) {
      if (enemy.visible) enemy.draw(ctx, view, blend);
    }
    for (const fireball of this.fireballs) fireball.draw(ctx, view, blend);
    for (const orb of this.orbs) orb.draw(ctx, view, blend);
    this.particles.draw(ctx, view, blend);
    this.follower?.draw(ctx, view, this.player);
    // Blink while enemies can't hurt you.
    const blink = this.state === 'playing' && this.safeTimer > 0
      && Math.floor(this.safeTimer * 10) % 2 === 0;
    if (!blink) this.player.draw(ctx, view, blend);

    // A blue tint shows that time is slowed.
    if (this.slowing) {
      ctx.fillStyle = 'rgba(80, 140, 255, 0.12)';
      ctx.fillRect(0, 0, CONFIG.screen.width, CONFIG.screen.height);
    }
    drawHud(ctx, this);
    if (this.boss?.awake && this.boss.visible && this.state === 'playing') drawBossBar(ctx, this.boss);
    if (this.banner) drawBanner(ctx, this.banner.text);
    if (this.state === 'finished') this.drawEnding(ctx);
    if (this.dialogue) this.dialogue.draw(ctx);
    if (this.showDebug) drawDebug(ctx, this);
    if (this.state === 'paused') drawPause(ctx);
  }

  drawEnding(ctx) {
    if (this.levelName === 'tutorial') {
      drawBanner(ctx, 'Pim made it home safe! Tutorial complete.', 34);
      const replay = CONFIG.devShortcuts ? ', or 1 to replay' : '';
      drawBanner(ctx, `Press Enter to start the journey${replay}`, 64);
    } else if (this.levelName === 'bonus') {
      drawBanner(ctx, 'Oda and Pim are home! Bonus level complete.', 34);
      drawBanner(ctx, 'Thanks for playing. Press Enter for the menu', 64);
    } else if (this.bonusUnlocked) {
      drawBanner(ctx, 'All 20 embers found! The sun is awake.', 34);
      drawBanner(ctx, 'BONUS LEVEL UNLOCKED: press Enter to play as Oda', 64);
    } else {
      drawBanner(ctx, `The sun is awake! Embers found: ${this.embersTaken} of ${this.level.embers.length}`, 34);
      drawBanner(ctx, 'Find all 20 for a bonus level. Press Enter for the menu', 64);
    }
  }
}

/** Do two boxes touch? */
function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
}
