// input.js - turns raw keyboard events into game actions.
//
// The rest of the game asks "is JUMP held?" and never mentions a real key,
// so controls can be changed in one place.

const KEY_TO_ACTION = {
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'jump',
  KeyW: 'jump',
  ArrowUp: 'jump',
  Escape: 'pause',
  KeyR: 'restart',
  Digit0: 'debug',
  KeyM: 'mute',
  Enter: 'confirm',
  ArrowDown: 'down',
  KeyS: 'down',
  KeyE: 'fireball',
  KeyQ: 'slow',
  KeyF: 'ice', // Oda only (bonus level).
  KeyB: 'bonus', // Menu: start the bonus level even while locked (for testing).
  // Testing shortcuts: jump straight to the start of section 1 to 9.
  Digit1: 'section1',
  Digit2: 'section2',
  Digit3: 'section3',
  Digit4: 'section4',
  Digit5: 'section5',
  Digit6: 'section6',
  Digit7: 'section7',
  Digit8: 'section8',
  Digit9: 'section9',
  KeyL: 'section10', // In the bonus level: straight to the Lich's hall.
};

export class Input {
  constructor() {
    this.keysDown = new Set(); // Physical keys held right now.
    this.justPressed = new Set(); // Actions pressed since the last physics step.
  }

  /** Start listening to a real browser window. */
  attach(target) {
    target.addEventListener('keydown', (event) => {
      // Leave browser shortcuts such as Cmd+R and Ctrl+W alone.
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!(event.code in KEY_TO_ACTION)) return;
      event.preventDefault(); // Stops Space and the arrows scrolling the page.
      if (!event.repeat) this.press(event.code);
    });

    target.addEventListener('keyup', (event) => {
      // macOS does not report key releases while Cmd is held, so let go of all.
      if (event.key === 'Meta') this.releaseAll();
      else this.release(event.code);
    });

    target.addEventListener('blur', () => this.releaseAll());
  }

  press(code) {
    this.keysDown.add(code);
    this.justPressed.add(KEY_TO_ACTION[code]);
  }

  release(code) {
    this.keysDown.delete(code);
  }

  releaseAll() {
    this.keysDown.clear();
  }

  /** True for as long as any key for this action is held. */
  held(action) {
    for (const code of this.keysDown) {
      if (KEY_TO_ACTION[code] === action) return true;
    }
    return false;
  }

  /** True for only one physics step after the key goes down. */
  pressed(action) {
    return this.justPressed.has(action);
  }

  /** Called at the end of every physics step. */
  endStep() {
    this.justPressed.clear();
  }
}
