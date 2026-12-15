// progress.js - remembers between visits whether level 2 is unlocked.
// Finishing level 1 (reaching the walled city) unlocks it.
//
// It uses the browser's localStorage. That can be missing (the tests run
// without a browser) or blocked (private windows), so every use is wrapped in
// try/catch and the game simply works without saving.

const KEY = 'ellemental.level2Unlocked';

export function isLevel2Unlocked() {
  try {
    return globalThis.localStorage?.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

export function unlockLevel2() {
  try {
    globalThis.localStorage?.setItem(KEY, 'yes');
  } catch {
    // Can't save: level 2 stays unlocked until the page is closed.
  }
}
