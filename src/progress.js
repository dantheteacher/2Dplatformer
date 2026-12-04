// progress.js - remembers between visits whether the bonus level is unlocked.
//
// It uses the browser's localStorage. That can be missing (the tests run
// without a browser) or blocked (private windows), so every use is wrapped in
// try/catch and the game simply works without saving.

const KEY = 'lastLamplighter.bonusUnlocked';

export function isBonusUnlocked() {
  try {
    return globalThis.localStorage?.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

export function unlockBonus() {
  try {
    globalThis.localStorage?.setItem(KEY, 'yes');
  } catch {
    // Can't save: the bonus stays unlocked until the page is closed.
  }
}
