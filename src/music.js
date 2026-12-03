// music.js - background music, played live with the Web Audio API.
//
// There are no sound files. Each note is a tiny synthesizer: an oscillator
// (the tone) going through a gain node (the volume), whose volume we shape so
// the note fades in and out instead of clicking.
//
// The song is 8 bars long at 90 beats per minute and loops forever. It has
// three parts: a bass line, a soft arpeggio (chord notes played one by one),
// and a melody on top.
//
// Browsers only allow sound after the player clicks or presses a key, so
// main.js calls start() from the first key press.

import { CONFIG } from './config.js';

const M = CONFIG.music;
const STEP = 60 / M.bpm / 2; // Seconds per eighth note. 8 steps = 1 bar.
const LOOKAHEAD = 0.15; // Schedule notes this far ahead, so timing stays exact.

// Four chords, one per bar: A minor, F major, C major, G major.
const CHORDS = [
  { bass: 'A2', notes: ['A3', 'C4', 'E4'] },
  { bass: 'F2', notes: ['F3', 'A3', 'C4'] },
  { bass: 'C3', notes: ['C4', 'E4', 'G4'] },
  { bass: 'G2', notes: ['G3', 'B3', 'D4'] },
];

// The melody, one entry per eighth note. null is a rest.
// Eight bars: the chords play twice, with a different tune the second time.
const MELODY = [
  'E5', null, 'C5', 'A4', null, 'B4', 'C5', null,
  'A4', null, null, 'C5', 'F5', null, 'E5', 'C5',
  'G4', null, 'C5', null, 'E5', null, 'D5', 'C5',
  'B4', null, 'G4', null, 'D5', null, null, null,
  'A5', null, 'G5', 'E5', null, 'C5', 'D5', 'E5',
  'F5', null, 'E5', 'C5', null, 'A4', 'C5', null,
  'E5', null, 'G5', null, 'E5', 'D5', 'C5', null,
  'D5', null, 'B4', 'G4', null, null, 'A4', null,
];

const BASS_STEPS = [0, 3, 4, 6]; // Which eighth notes of each bar get a bass note.
const ARPEGGIO = [0, 1, 2, 1]; // Order of chord notes: low, middle, high, middle.

/** Turn a note name such as 'A4' or 'C#5' into a frequency in hertz. */
export function frequency(name) {
  const SEMITONES = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const [, letter, sharp, octave] = name.match(/^([A-G])(#?)(\d)$/);
  const fromA4 = SEMITONES[letter] + (sharp ? 1 : 0) + (Number(octave) - 4) * 12;
  return 440 * 2 ** (fromA4 / 12); // Each semitone multiplies by 2^(1/12).
}

export class Music {
  constructor() {
    this.context = null; // Created on start(), after the first key press.
    this.step = 0; // Which eighth note of the song comes next.
    this.nextTime = 0; // When that note should sound, in audio-clock seconds.
    this.muted = false;
    this.paused = false;
  }

  start() {
    if (this.context) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return; // Very old browser: play without music.
    this.context = new AudioContext();
    this.master = this.context.createGain(); // One volume knob for everything.
    this.master.gain.value = this.muted ? 0 : M.volume;
    this.master.connect(this.context.destination);
    this.nextTime = this.context.currentTime + 0.05;
    // Check often, but schedule each note precisely on the audio clock.
    setInterval(() => this.schedule(), 25);
  }

  setMuted(muted) {
    if (muted === this.muted) return;
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : M.volume;
  }

  /** The music stops while the game is paused, and carries on afterwards. */
  setPaused(paused) {
    if (paused === this.paused || !this.context) return;
    this.paused = paused;
    if (paused) this.context.suspend();
    else this.context.resume();
  }

  /** Queue every note that starts within the lookahead window. */
  schedule() {
    while (this.nextTime < this.context.currentTime + LOOKAHEAD) {
      this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % MELODY.length;
      this.nextTime += STEP;
    }
  }

  playStep(step, time) {
    const inBar = step % 8;
    const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];

    if (BASS_STEPS.includes(inBar)) {
      this.note(chord.bass, time, STEP * 1.8, 'triangle', 0.55);
    }
    const arpNote = chord.notes[ARPEGGIO[inBar % ARPEGGIO.length]];
    this.note(arpNote, time, STEP * 0.9, 'square', 0.06);

    if (MELODY[step]) this.note(MELODY[step], time, STEP * 1.9, 'triangle', 0.35);
  }

  /** Play one note: a quick fade in, then a slow fade out. */
  note(name, time, length, wave, volume) {
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = wave;
    osc.frequency.value = frequency(name);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + length + 0.05);
  }
}
