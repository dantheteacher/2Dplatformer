# The Last Lamplighter

A one-level 2D platformer for the browser, made with HTML5 Canvas and plain
JavaScript. There is nothing to install or build.

**Status:** Milestone 4 of 5, plus a bonus level. A title menu leads to:

- **Tutorial**: ten sections that each teach one skill, ending at a cabin.
- **The Journey**: the full level. Pim follows teacher Oda, who went to wake
  the sun and forgot her lunch, through the Dead Forest, the Crystal Cave and
  the Sky Bridge (450 columns). Lamps mark checkpoints, 20 embers are hidden
  along the way, and four story scenes play as typewriter dialogue.

Pixel art, hearts and a HUD, two spells, and background music are all in.

- **Bonus: Oda's Way Home**: unlocked by finishing the journey with all 20
  embers (remembered in the browser). You play as teacher Oda, walking Pim home
  through the sky, cave and forest to a castle a Lich has built over the cabin.
  Oda has fireball, slow time, a **double jump** and an **ice blast** (F).
  Every enemy has double health (small pips show it), wraiths drift through
  walls, the castle has lava, and the Lich boss guards the cabin door.
  The developer build adds testing shortcuts (see below).

## Run it

From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. A server is needed because browsers do not
load JavaScript modules from files opened directly. Stop it with Ctrl+C.

If an edit does not show up, do a hard refresh (Cmd+Shift+R or Ctrl+Shift+R).

## Controls

| Action | Keys |
|---|---|
| Move | Left / right arrows |
| Jump (hold for higher) | Space or up arrow |
| Pause | Esc |
| Restart from checkpoint | R |
| Fireball | E |
| Slow time (hold) | W |
| Music on / off | M |
| Menu: choose / start | Up and Down, Enter |
| Next line of dialogue | Space or Enter |
| Ice blast (Oda, bonus level) | F |
| Double jump (Oda) | jump again in mid-air |

## Enemies

- **Skeleton**: walks back and forth like a Goomba. Land on its head to defeat
  it; touching it any other way sends you back to the checkpoint. Section 6 has
  a gate that only opens once both skeletons are defeated.
- **Flying pig**: like a flying Koopa. The first stomp knocks off its wings and
  it walks; the second defeats it. In section 7 you must bounce off two
  floating pigs to cross a pit that is too wide to jump.

- **Zombie**: slow, but shuffles towards you when close. It can't be stomped
  and you can't walk through it. Two fireballs defeat it. Section 8 is a low
  tunnel with two zombies, so fireballs are the only way through.

Holding jump as you land on an enemy bounces you higher. A fireball defeats a
skeleton or pig in one hit.

### Testing shortcuts (developer build only)

These work only when `devShortcuts` is `true` in `src/config.js`. The public
release ships with it set to `false`.

| Action | Keys |
|---|---|
| Jump to a section's checkpoint | 1 to 9 |
| Jump to the Lich (bonus level) | L |
| Start the bonus level from the menu, even while locked | B |
| Show live speed and timers | 0 |

## The bonus level

- **Ice blast** (F): freezes an enemy for 3.5 seconds. Frozen enemies can't
  move or hurt you, and you can stand on them like a block of ice (section 2's
  gap is too wide without freezing or bouncing off the flying pig).
- **Wraith**: a ghost that floats towards you straight through walls (but not
  far from home). It can't be stomped; fire burns it, ice freezes it in mid-air.
- **Lava**: like a pit, it costs a heart and returns you to the lamp.
- **The Lich** (18 health): floats in its hall, teleports between three spots,
  and throws dark orbs (a fireball or ice blast cancels an orb). A fireball
  takes 1 health. Stomping only works while it is frozen, and then takes 4.
  It breaks free after 2 seconds and can't be frozen again straight away. At
  half health it summons two skeleton guards and throws three orbs at a time.
  Its hall has a solid floor with no lava or pits. When it wakes, a lava
  geyser erupts behind you and another blocks the exit; touching one hurts.
  Beating it crumbles the guards and the geysers die down.
- Code: `src/levels/bonus.js` (map and story), `src/entities/lich.js` (boss and
  orbs), `src/progress.js` (the unlock), and `tests/bonus.test.js`.

## Hearts and spells

- You have **3 hearts**. A pit or an enemy hit costs one. Pits send you back to
  the checkpoint; enemy hits knock you back and make you blink (safe) for a
  moment. Losing all three hearts restarts the whole level from the beginning,
  with hearts refilled.
- **Fireball** (E): flies straight ahead up to 10 tiles, then fizzles out in
  a puff of smoke. A short cooldown, at most two on screen.
- **Slow time** (hold W): while held, the world runs at 35% speed, but Pim
  does not. Letting go stops it. Holding drains a 3-second meter (the bar in
  the top right), which refills when you let go. Section 9 has a gate that only
  stays open long enough if you slow time.

## Music and sound

`src/music.js` makes all the sound live with the Web Audio API (no sound
files). Each zone has its own 8-bar song at 90 BPM: a spooky A-minor tune in the
forest, a slow D-minor tune with an echo in the cave, and a bright C-major tune
on the Sky Bridge. Songs change at the next bar line so the beat never
stumbles. Jumping, stomping, fireballs, getting hurt, embers, lamps, gates,
plates and slow time each have a short sound effect.

The game itself never plays sound: it lists what happened each frame in
`game.events`, and `main.js` plays a sound for each one. Browsers only allow
sound after a key press or click, so it starts on your first key. M mutes it.

## Code tour

| File | Job |
|---|---|
| `src/config.js` | Every tuning value. Start here to change the feel. |
| `src/main.js` | Canvas setup and the animation loop |
| `src/game.js` | Runs each step, checkpoints, pause, drawing order |
| `src/input.js` | Turns keys into actions such as "jump" |
| `src/physics.js` | Collision with tiles, ledges and moving platforms |
| `src/camera.js` | Follows the player smoothly |
| `src/level.js` | Turns a level's text map into tiles, enemies, embers |
| `src/levels/` | The two levels' maps, and the story text |
| `src/dialogue.js` | The typewriter text box |
| `src/particles.js` | Dust and sparkles (just for looks) |
| `src/menu.js` | The title screen |
| `src/ui.js` | Text and overlays |
| `src/music.js` | Background music, synthesized live |
| `src/sprites.js` | All pixel art (written as text), tiles and the night sky |
| `src/entities/` | The player, moving platforms, enemies, fireballs |

### Ideas worth explaining

- **Fixed timestep** (`Game.advance`): physics always runs in slices of 1/120 of
  a second, so the game behaves the same on a 30 Hz or 144 Hz screen.
- **One axis at a time** (`physics.js`): move sideways and fix overlaps, then
  move vertically and fix overlaps.
- **Coyote time and jump buffering** (`Player.updateTimers`): two short timers
  that forgive a jump pressed slightly too late or too early.
- **Variable jump height** (`Player.jump`): letting go of jump cuts the rise short.

## Tests (optional)

With Node.js 22 or newer:

```bash
npm test
```

This checks the movement and enemy rules, and a small search program plays the
course to prove that it can be finished. It also plays it with an ability taken
away (no ledges, no stomping, no fireballs, no slow motion) to prove there is no
shortcut past any section.
