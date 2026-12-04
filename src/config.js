// config.js - every tuning value in the game lives here.
//
// Units: distances are in pixels, times are in seconds.
// So speed is pixels per second, and acceleration is pixels per second squared.
// One tile is 16 pixels.

export const CONFIG = {
  // Testing shortcuts: number keys and L jump to sections, B starts the bonus
  // level from the menu even while locked, 0 shows debug numbers. True only
  // in the developer build (DevOption); false in the public release.
  devShortcuts: false,

  screen: {
    width: 480, // The game is drawn at this small size, then scaled up.
    height: 270,
  },

  loop: {
    step: 1 / 120, // Physics always advances in slices of exactly this long.
    maxFrame: 0.1, // After a long freeze, simulate at most this much time.
  },

  tile: 16,

  player: {
    width: 10,
    height: 18,

    // Running
    maxSpeed: 140,
    groundAccel: 620, // Speeding up.
    turnAccel: 1300, // Skidding round to face the other way.
    groundFriction: 800, // Slowing down with no key held.
    airAccel: 600, // Steering in mid-air.
    airFriction: 180, // Low, so a jump keeps its momentum.

    // Jumping
    jumpSpeed: 350, // Launch speed. A standing jump clears 4 tiles.
    runJumpBonus: 0.12, // Extra launch speed, as a share of running speed.
    jumpCutSpeed: 120, // Letting go of jump early limits upward speed to this.
    riseGravity: 900,
    fallGravity: 1300, // Falling is heavier than rising, so jumps feel snappy.
    maxFallSpeed: 380,

    // Forgiveness
    coyoteTime: 0.1, // You can still jump this long after leaving a ledge.
    jumpBuffer: 0.12, // A jump pressed this long before landing still counts.

    // Stomping
    stompBounce: 230, // Bounce speed after landing on an enemy...
    stompBounceHigh: 360, // ...or this, if jump is held at that moment.
    cheerHop: 170, // How high Pim hops when celebrating at the cabin.
    safeTime: 1.5, // After returning to a checkpoint, enemies can't hurt you.

    // Getting hurt
    hearts: 3, // Pits and enemy hits each cost one. At zero: back to the checkpoint, refilled.
    hurtTime: 1.2, // After a hit, enemies can't hurt you again for this long.
    knockbackX: 160,
    knockbackY: 200,
  },

  spells: {
    fireball: {
      speed: 260,
      range: 160, // Pixels (10 tiles) it can fly before it fizzles out.
      fizzleTime: 0.25, // How long the puff of smoke lasts.
      cooldown: 0.35, // Seconds between casts.
      maxOnScreen: 2,
    },
    ice: {
      // Oda's ice blast (bonus level): freezes an enemy into a block of ice.
      speed: 220,
      range: 140, // Pixels it can fly before it melts away.
      fizzleTime: 0.25,
      cooldown: 0.6,
      maxOnScreen: 1,
      freezeTime: 3.5, // Seconds a normal enemy stays frozen (safe to stand on).
      bossFreezeTime: 2, // The Lich breaks free sooner...
      bossImmuneTime: 2.5, // ...and can't be frozen again straight away.
    },
    slow: {
      // Works only while the key is held, using up a meter.
      scale: 0.35, // The world runs at this share of normal speed. Pim does not.
      meter: 3, // A full meter lasts this many seconds of holding.
      refill: 0.5, // Meter seconds regained per second while not holding.
      minToStart: 0.3, // An almost empty meter must refill this far first.
    },
  },

  // Teacher Oda, the hero of the bonus level: taller than Pim, and can jump
  // once more in mid-air.
  oda: {
    width: 10,
    height: 22,
    doubleJumpSpeed: 330, // Launch speed of the jump in mid-air.
  },

  enemies: {
    walkSpeed: 30, // Skeletons and pigs that lost their wings.
    gravity: 1100,
    maxFallSpeed: 380,
    hopSpeed: 260, // How hard a winged "hopper" pig jumps.
    bobHeight: 20, // A "bobber" pig floats this far above and below its start.
    bobPeriod: 2.4, // Seconds for one full float up and down.
    squishTime: 0.4, // How long a defeated enemy stays on screen.
    zombieSpeed: 14,
    zombieChaseSpeed: 30,
    zombieSight: 120, // Zombies notice the player this close.
    zombieHealth: 2, // Fireballs needed.
    wraithSpeed: 34, // Wraiths drift towards you, straight through walls.
    wraithSight: 170,
    wraithLeash: 160, // ...but never drift more than this far from where they start.
  },

  // The Lich, the boss at the end of the bonus level.
  lich: {
    health: 9, // Doubled by the bonus level's strength, so 18.
    frozenStompDamage: 4, // Stomping it while frozen hurts it most.
    hover: 6, // Its feet float this far above the floor.
    teleportEvery: 4.5, // Seconds between teleports (3.5 when hurt).
    fadeTime: 0.4, // Vanishing and appearing each take this long.
    shootEvery: 1.7, // Seconds between dark orbs (1.2 when hurt).
    orbSpeed: 95,
    orbLife: 5,
  },

  gates: {
    timedOpen: 1.2, // A timed gate stays open this long after you leave its plate.
  },

  music: {
    bpm: 90,
    volume: 0.18, // 0 is silent, 1 is full volume.
    sfxVolume: 0.35, // Sound effects.
  },

  camera: {
    lookAhead: 46, // How far the view shifts towards where you are facing.
    followX: 4.5, // Higher is snappier.
    followY: 5,
    marginTop: 60, // The player never gets closer than this to the top edge...
    marginBottom: 70, // ...or to the bottom edge.
  },
};
