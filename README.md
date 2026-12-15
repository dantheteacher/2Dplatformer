# Ellemental

A 2D platformer for the browser, made with HTML5 Canvas and plain JavaScript.
There is nothing to install or build.

**The story:** in Elle's kingdom, elemental magic is against the law. The Dark
King made it so, and his soldiers hunt anyone born with fire or frost in their
hands. Elle is one of them. To save the kingdom she must use the culmination
of all her powers to defeat him.

A title menu leads to:

- **Tutorial: The Way Home**: Elle, a teenage girl in a mage's robe, finds
  her way home through her village at night while the King's soldiers search
  for magic. Eleven sections that each teach one skill, ending at her front
  door. Her double jump and ice ball awaken in sections 9 and 10.
- **Level 1: The Walled City**: Elle crosses the desert to the walled city:
  the dunes, the sandstone caves and the mountain pass (450 columns).
  Lanterns mark checkpoints, 20
  embers are hidden along the way, and story scenes play as typewriter dialogue.
- **Level 2: The Dark King**: inside the city, over the rooftops, through the
  tunnels beneath it and into the palace, to the Dark King's throne hall. It
  follows straight on from level 1, and unlocks on the menu once level 1 is
  finished (remembered in the browser).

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
| Double jump (from tutorial section 9) | jump again in mid-air |
| Fireball | E |
| Ice ball (from tutorial section 10) | F |
| Pause | Esc |
| Restart from checkpoint | R |
| Music on / off | M |
| Menu: choose / start | Up and Down, Enter |
| Next line of dialogue | Space or Enter |

## Elle's powers

- **Fireball** (E): flies straight ahead up to 10 tiles, then fizzles out in
  a puff of smoke. A short cooldown, at most two on screen.
- **Ice ball** (F): freezes an enemy for 3.5 seconds. Frozen
  enemies can't move or hurt you, and you can stand on them like a block of ice.
- **Double jump**: press jump again in mid-air, once per jump.
  Bouncing off an enemy gives it back.

Elle starts the tutorial with only the fireball. Walking into section 9 awakens
the double jump, and section 10 the ice ball; neither section can be passed
without its power. They come last on purpose, because a double jump would let
you skip the earlier sections. Levels 1 and 2 start with every power.

## Hearts

You have **3 hearts**. A pit, a fire pit or an enemy hit costs one. Pits send
you back to the checkpoint; enemy hits knock you back and make you blink (safe)
for a moment. Losing all three hearts restarts the whole level from the
beginning, with hearts refilled.

## Enemies

- **Sword soldier**: marches back and forth like a Goomba. Land on its helmet
  to defeat it. Tutorial section 6 has a gate that only opens once both
  soldiers are defeated.
- **Dragonfly drone**: a clockwork dragonfly, like a flying Koopa. The first
  stomp breaks its wings and it skitters along the ground; the second defeats
  it. In tutorial section 7 you must bounce off a hovering drone to cross a
  pit that is too wide to jump.
- **Axe soldier**: slow in heavy armour, but marches towards you when close.
  It can't be stomped and you can't walk through it. Two fireballs defeat it.
- **Shade** (level 2): a shadow spirit that floats towards you straight through
  walls (but not far from home). It can't be stomped; fire burns it, ice
  freezes it in mid-air.

Holding jump as you land on an enemy bounces you higher. A fireball defeats a
sword soldier or drone in one hit. In level 2 every enemy has double health
(small pips above its head show it).

## The Dark King

A hooded figure of shadow with a gold crown and red eyes, 18 health. He floats
in his throne hall, teleports between three spots, and throws shadow orbs (a
fireball or ice ball cancels an orb). A fireball takes 1 health. Stomping only
works while he is frozen, and then takes 4: fire, ice and a jump together are
the "culmination of her powers". He breaks free after 2 seconds and can't be
frozen again straight away. At half health he summons two sword-soldier guards
and throws three orbs at a time. When he wakes, a fire geyser erupts behind you
and another blocks the exit; touching one hurts. Beating him fells the guards
and the geysers die down.

### Testing shortcuts (developer build only)

These work only when `devShortcuts` is `true` in `src/config.js`. The developer
build also sets `unlimitedHearts` to `true`, so hits and pits never cost a heart
(you still get knocked back or sent to the checkpoint). The public release ships
with both set to `false`.

| Action | Keys |
|---|---|
| Jump to a section's checkpoint | 1 to 9 |
| Jump to the Dark King's throne hall (level 2) | K |
| Start level 2 from the menu, even while locked | B |
| Show live speed and timers | 0 |

## Music and sound

`src/music.js` makes all the sound live with the Web Audio API (no sound
files), in an 8-bit style: pulse waves for the melody, a triangle wave for the
bass, and filtered noise for the drums, like an old game console. Each zone has
its own dark fantasy song at 96 BPM in a minor key: a wistful village theme,
a desert theme for the dunes, an echoing cave theme, a marching mountain theme,
a tense city theme and a driving palace theme for the Dark King. Songs change
at the next bar line so the beat never stumbles. Jumps, stomps, spells, getting
hurt, embers, lanterns, gates and the boss each have a short sound effect.

The game itself never plays sound: it lists what happened each frame in
`game.events`, and `main.js` plays a sound for each one. Browsers only allow
sound after a key press or click, so it starts on your first key. M mutes it.

## Art

All the pixel art is written as text in `src/sprites.js`, in a desert palette:
dark brown `#2D1A0C`, warm earth `#7C532D`, gold sand `#BA9261` and desert gold
`#CBAE82`, with Elle's teal cloak and the Dark King's crimson and purple as
accents. Elle is a teenage girl with long auburn hair, in a teal mage's robe
with a gold sash. She is drawn from parts (head, robe, feet), so a walking frame
only swaps the feet.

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
| `src/levels/` | The tutorial and both levels: maps and story text |
| `src/dialogue.js` | The typewriter text box |
| `src/particles.js` | Dust and sparkles (just for looks) |
| `src/menu.js` | The title screen |
| `src/ui.js` | Text and overlays |
| `src/music.js` | Background music, synthesized live |
| `src/sprites.js` | All pixel art (written as text), tiles and backgrounds |
| `src/entities/` | Elle, moving platforms, enemies, the Dark King, spells |
| `src/progress.js` | Remembers that level 2 is unlocked |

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
away (no ledges, no stomping, no fireballs, no double jump, no drone) to prove there is no
shortcut past any section.
