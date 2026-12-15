// darkKing.js - the Dark King, a hooded figure of shadow who rules the
// kingdom and has outlawed elemental magic. He is the boss of level 2. Also
// the shadow orbs he throws.
//
// How the fight works:
//   - The Dark King floats just above the floor and wakes when Elle enters
//     his throne hall.
//   - Every few seconds he vanishes and reappears somewhere else in the hall
//     (his "anchors", set by the level). He never reappears right on top of you.
//   - In between, he throws shadow orbs at you. An orb hurts like an enemy.
//   - A fireball takes 1 health. Stomping him does nothing, unless he is
//     frozen: an ice ball traps him for 2 seconds, and a stomp then breaks the
//     ice for 4 health. After breaking free he can't be frozen again for a moment.
//     That is the "culmination of her powers": fire, ice and her jump together.
//   - At half health he gets angry: he summons his two sword-soldier guards,
//     and throws three orbs at a time, more often.
//   - When he is defeated his guards fall too, and the fire geyser blocking
//     the way out dies down (the geysers are in his section, see level.js).

import { CONFIG } from '../config.js';
import { Enemy, drawIceBlock } from './enemies.js';
import { lerp } from '../physics.js';
import { drawSprite } from '../sprites.js';

const L = CONFIG.darkKing;
const ICE = CONFIG.spells.ice;

export class DarkKing extends Enemy {
  constructor(point, strength) {
    super(point, { width: 16, height: 24 }, strength);
    this.baseHealth = L.health;
    this.isBoss = true;
    this.anchors = [point.x]; // Where he can appear: x positions, set by the level.
    this.minions = []; // Guards he summons at half health.
    this.reset();
  }

  reset() {
    super.reset();
    this.y = this.prevY = this.spawn.y - this.height - L.hover;
    this.awake = false;
    this.angry = false; // Half health or less.
    this.anchor = this.anchors.indexOf(this.spawn.x);
    this.fade = 1; // 1 = fully visible, 0 = vanished.
    this.teleporting = false;
    this.teleportTimer = L.teleportEvery;
    this.shootTimer = L.shootEvery;
    this.iceImmune = 0; // Can't be frozen while above 0.
    this.facing = -1;
    this.shots = []; // New orbs, which game.js collects each step.
    this.events = []; // Sounds for game.js to play, such as 'teleport'.
  }

  /** He can only be hit (or hurt you) while mostly visible. */
  get active() {
    return this.alive && this.fade > 0.5;
  }

  get visible() {
    return this.alive || this.squishTimer > 0;
  }

  /** Only a frozen Dark King can be stomped. */
  get stompable() {
    return this.frozen;
  }

  update(dt, level, player) {
    this.iceImmune -= dt;
    super.update(dt, level, player);
  }

  move(dt, level, player) {
    const middle = (body) => body.x + body.width / 2;
    if (!this.awake) {
      // Wakes when the player walks into the hall.
      if (Math.abs(middle(player) - middle(this)) < 12 * CONFIG.tile) this.awake = true;
      else return;
    }
    this.facing = middle(player) < middle(this) ? -1 : 1;
    this.vx = this.facing; // Only used to flip the picture.

    // Bob gently up and down.
    const floating = this.spawn.y - this.height - L.hover;
    this.y = floating + Math.sin(this.time * 2.5) * 3;

    this.teleportTimer -= dt;
    if (this.teleporting) {
      this.fade -= dt / L.fadeTime;
      if (this.fade <= 0) {
        this.jumpToNewAnchor(player);
        this.teleporting = false;
      }
      return;
    }
    if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / L.fadeTime);

    if (this.teleportTimer <= 0) {
      this.teleporting = true;
      this.events.push('teleport');
      return;
    }

    this.shootTimer -= dt;
    if (this.shootTimer <= 0 && this.fade >= 1) {
      this.shoot(player);
      this.shootTimer = this.angry ? L.shootEvery * 0.7 : L.shootEvery;
    }
  }

  /** Reappear at another anchor, never one right next to the player. */
  jumpToNewAnchor(player) {
    const playerX = player.x + player.width / 2;
    const choices = this.anchors
      .map((x, i) => ({ x, i }))
      .filter(({ x, i }) => i !== this.anchor && Math.abs(x - playerX) > 48);
    const pick = choices.length > 0
      ? choices[Math.floor(this.time * 7) % choices.length] // "Random", but repeatable.
      : { x: this.anchors[this.anchor], i: this.anchor };
    this.anchor = pick.i;
    this.x = this.prevX = pick.x - this.width / 2;
    this.fade = 0;
    this.teleportTimer = this.angry ? L.teleportEvery - 1 : L.teleportEvery;
    this.shootTimer = 0.8; // A short breather after appearing.
  }

  /** Throw an orb at the player: three in a fan once angry. */
  shoot(player) {
    const fromX = this.x + this.width / 2;
    const fromY = this.y + 8;
    const angle = Math.atan2(
      (player.y + player.height / 2) - fromY,
      (player.x + player.width / 2) - fromX,
    );
    const spread = this.angry ? [-0.35, 0, 0.35] : [0];
    for (const offset of spread) this.shots.push(new Orb(fromX, fromY, angle + offset));
    this.events.push('orb');
  }

  damage(amount) {
    super.damage(amount);
    if (this.alive && !this.angry && this.health <= this.maxHealth / 2) {
      // Half health: summon the guards and vanish at once.
      this.angry = true;
      for (const minion of this.minions) minion.dormant = false;
      this.events.push('summon');
      this.teleporting = true;
    }
  }

  stomp() {
    if (!this.frozen) return;
    this.frozenTimer = 0; // The stomp shatters the ice.
    this.iceImmune = ICE.bossImmuneTime;
    this.events.push('shatter');
    this.damage(L.frozenStompDamage);
  }

  freeze() {
    if (this.iceImmune > 0 || this.frozen) return;
    this.frozenTimer = ICE.bossFreezeTime;
    this.iceImmune = ICE.bossFreezeTime + ICE.bossImmuneTime;
  }

  /** His guards fall with him. */
  defeat() {
    super.defeat();
    this.squishTimer = 1.2; // A longer fade-out than other enemies.
    for (const minion of this.minions) {
      if (minion.dormant) {
        minion.alive = false; // Never summoned: just gone.
      } else if (minion.alive) minion.defeat();
    }
  }

  draw(ctx, view, blend) {
    const { x, y } = this.drawPosition(view, blend);
    const flip = this.facing < 0;
    if (!this.alive) {
      // Dissolves upwards into smoke.
      const t = this.squishTimer / 1.2;
      ctx.globalAlpha = Math.max(0, t);
      drawSprite(ctx, 'darkKing', x, y - (1 - t) * 16, flip);
      ctx.globalAlpha = 1;
      return;
    }
    // A dark purple glow around him.
    const glow = ctx.createRadialGradient(x + 8, y + 12, 2, x + 8, y + 12, 26);
    glow.addColorStop(0, `rgba(170, 60, 255, ${0.3 * this.fade})`);
    glow.addColorStop(1, 'rgba(170, 60, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 18, y - 14, 52, 52);
    ctx.globalAlpha = Math.max(0, this.fade);
    const frame = this.shootTimer < 0.3 ? 'darkKingCast' : 'darkKing';
    drawSprite(ctx, frame, x, y, flip);
    ctx.globalAlpha = 1;
    if (this.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(x + 2, y, this.width - 4, this.height);
    }
    if (this.frozen) drawIceBlock(ctx, x, y, this.width, this.height, this.frozenTimer);
  }
}

/** A shadow orb thrown by the Dark King. It flies straight and hurts on touch. */
export class Orb {
  constructor(x, y, angle) {
    this.width = 6;
    this.height = 6;
    this.x = this.prevX = x - 3;
    this.y = this.prevY = y - 3;
    this.vx = Math.cos(angle) * L.orbSpeed;
    this.vy = Math.sin(angle) * L.orbSpeed;
    this.life = L.orbLife;
    this.alive = true;
    this.time = 0;
  }

  update(dt, level) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.time += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    const column = Math.floor((this.x + 3) / CONFIG.tile);
    const row = Math.floor((this.y + 3) / CONFIG.tile);
    if (this.life <= 0 || level.isSolid(column, row)) this.alive = false;
  }

  draw(ctx, view, blend) {
    const x = Math.round(lerp(this.prevX, this.x, blend)) - view.x;
    const y = Math.round(lerp(this.prevY, this.y, blend)) - view.y;
    const pulse = Math.floor(this.time * 10) % 2;
    ctx.fillStyle = 'rgba(190, 70, 255, 0.35)';
    ctx.fillRect(x - 2 - pulse, y - 2 - pulse, 10 + pulse * 2, 10 + pulse * 2);
    ctx.fillStyle = '#1c0a24';
    ctx.fillRect(x, y, 6, 6);
    ctx.fillStyle = '#e070ff';
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }
}
