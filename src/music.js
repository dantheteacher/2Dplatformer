// music.js - background music and sound effects, played live with the Web
// Audio API.
//
// There are no sound files. Each note is a tiny synthesizer: an oscillator
// (the tone) going through a gain node (the volume), whose volume we shape so
// the note fades in and out instead of clicking.
//
// Each zone has its own 8-bar song at 90 beats per minute, with a bass line,
// an arpeggio (chord notes played one by one) and a melody:
//   forest  A minor, a little spooky
//   cave    D minor, slow and sparse, with an echo
//   sky     C major, bright and hopeful
//   castle  E minor with a sharp D#, a driving bass for the Lich's castle
// Songs change at the start of the next bar, so the beat never stumbles.
//
// Browsers only allow sound after the player clicks or presses a key, so
// main.js calls start() from the first key press.

import { CONFIG } from './config.js';

const M = CONFIG.music;
const STEP = 60 / M.bpm / 2; // Seconds per eighth note. 8 steps = 1 bar.
const LOOKAHEAD = 0.15; // Schedule notes this far ahead, so timing stays exact.

const SONGS = {
  forest: {
    chords: [
      { bass: 'A2', notes: ['A3', 'C4', 'E4'] },
      { bass: 'F2', notes: ['F3', 'A3', 'C4'] },
      { bass: 'C3', notes: ['C4', 'E4', 'G4'] },
      { bass: 'G2', notes: ['G3', 'B3', 'D4'] },
    ],
    // One entry per eighth note; null is a rest. Two 4-bar phrases.
    melody: [
      'E5', null, 'C5', 'A4', null, 'B4', 'C5', null,
      'A4', null, null, 'C5', 'F5', null, 'E5', 'C5',
      'G4', null, 'C5', null, 'E5', null, 'D5', 'C5',
      'B4', null, 'G4', null, 'D5', null, null, null,
      'A5', null, 'G5', 'E5', null, 'C5', 'D5', 'E5',
      'F5', null, 'E5', 'C5', null, 'A4', 'C5', null,
      'E5', null, 'G5', null, 'E5', 'D5', 'C5', null,
      'D5', null, 'B4', 'G4', null, null, 'A4', null,
    ],
    bassSteps: [0, 3, 4, 6],
    arpWave: 'square',
    leadWave: 'triangle',
    echo: false,
  },
  cave: {
    chords: [
      { bass: 'D2', notes: ['D3', 'F3', 'A3'] },
      { bass: 'A#1', notes: ['A#2', 'D3', 'F3'] },
      { bass: 'G2', notes: ['G3', 'A#3', 'D4'] },
      { bass: 'A2', notes: ['A3', 'C#4', 'E4'] },
    ],
    melody: [
      'A4', null, null, null, 'F4', null, null, null,
      'D5', null, null, 'C5', 'A#4', null, null, null,
      'G4', null, null, null, 'A#4', null, 'D5', null,
      'C#5', null, null, null, 'E5', null, null, null,
      'F5', null, null, 'E5', 'D5', null, null, null,
      'D5', null, null, null, 'A#4', null, 'F4', null,
      'G4', null, null, 'A#4', 'D5', null, null, null,
      'E5', null, 'C#5', null, 'A4', null, null, null,
    ],
    bassSteps: [0, 4],
    arpWave: 'sine',
    leadWave: 'sine',
    echo: true, // Each note repeats softly, like sound bouncing off rock.
  },
  sky: {
    chords: [
      { bass: 'C3', notes: ['C4', 'E4', 'G4'] },
      { bass: 'G2', notes: ['G3', 'B3', 'D4'] },
      { bass: 'A2', notes: ['A3', 'C4', 'E4'] },
      { bass: 'F2', notes: ['F3', 'A3', 'C4'] },
    ],
    melody: [
      'G5', null, 'E5', 'G5', 'C6', null, 'G5', null,
      'D5', null, 'G5', null, 'B5', null, 'A5', 'G5',
      'E5', null, 'A5', null, 'C6', null, 'B5', 'A5',
      'F5', null, 'A5', null, 'C6', null, null, null,
      'E5', 'F5', 'G5', null, 'E5', null, 'C5', null,
      'D5', null, 'B4', 'D5', 'G5', null, null, null,
      'C5', 'E5', 'A5', null, 'G5', null, 'E5', null,
      'F5', null, 'A5', null, 'G5', null, null, null,
    ],
    bassSteps: [0, 2, 4, 6],
    arpWave: 'triangle',
    leadWave: 'square',
    echo: false,
  },
  castle: {
    chords: [
      { bass: 'E2', notes: ['E3', 'G3', 'B3'] },
      { bass: 'C2', notes: ['C3', 'E3', 'G3'] },
      { bass: 'A1', notes: ['A2', 'C3', 'E3'] },
      { bass: 'B1', notes: ['B2', 'D#3', 'F#3'] },
    ],
    melody: [
      'E5', null, 'B4', null, 'G4', null, 'E4', null,
      'C5', null, 'B4', 'A4', 'G4', null, 'E4', null,
      'A4', null, 'C5', null, 'E5', null, 'D5', 'C5',
      'B4', null, 'D#5', null, 'F#5', null, null, null,
      'E5', 'F#5', 'G5', null, 'F#5', 'E5', 'D#5', null,
      'E5', null, 'C5', null, 'G4', null, 'C5', null,
      'A4', 'B4', 'C5', null, 'E5', null, 'A5', null,
      'B5', null, 'A5', null, 'F#5', null, 'D#5', null,
    ],
    bassSteps: [0, 1, 2, 3, 4, 5, 6, 7], // Every eighth note: restless.
    arpWave: 'square',
    leadWave: 'triangle',
    echo: false,
  },
};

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
    this.song = SONGS.forest;
    this.nextSong = null; // Waiting to start at the next bar.
    this.step = 0; // Which eighth note of the song comes next.
    this.nextTime = 0; // When that note should sound, in audio-clock seconds.
    this.muted = false;
    this.paused = false;
  }

  start() {
    if (this.context) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return; // Very old browser: play without sound.
    this.context = new AudioContext();
    // Three volume knobs: one for everything (mute), and one each for the
    // music and the sound effects underneath it.
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.context.destination);
    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = M.volume;
    this.musicGain.connect(this.master);
    this.sfxGain = this.context.createGain();
    this.sfxGain.gain.value = M.sfxVolume;
    this.sfxGain.connect(this.master);
    this.nextTime = this.context.currentTime + 0.05;
    // Check often, but schedule each note precisely on the audio clock.
    setInterval(() => this.schedule(), 25);
  }

  /** Ask for a zone's song. It starts at the beginning of the next bar. */
  setSong(name) {
    const song = SONGS[name] ?? SONGS.forest;
    this.nextSong = song === this.song ? null : song;
  }

  setMuted(muted) {
    if (muted === this.muted) return;
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 1;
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
      if (this.nextSong && this.step % 8 === 0) {
        this.song = this.nextSong;
        this.nextSong = null;
        this.step = 0;
      }
      this.playStep(this.step, this.nextTime);
      this.step = (this.step + 1) % this.song.melody.length;
      this.nextTime += STEP;
    }
  }

  playStep(step, time) {
    const song = this.song;
    const inBar = step % 8;
    const chord = song.chords[Math.floor(step / 8) % song.chords.length];

    if (song.bassSteps.includes(inBar)) {
      this.note(chord.bass, time, STEP * 1.8, 'triangle', 0.55);
    }
    const arpNote = chord.notes[ARPEGGIO[inBar % ARPEGGIO.length]];
    this.note(arpNote, time, STEP * 0.9, song.arpWave, song.arpWave === 'square' ? 0.06 : 0.12);

    const lead = song.melody[step];
    if (lead) {
      const loud = song.leadWave === 'square' ? 0.12 : 0.35;
      this.note(lead, time, STEP * 1.9, song.leadWave, loud);
      if (song.echo) this.note(lead, time + STEP * 3, STEP * 1.9, song.leadWave, loud * 0.3);
    }
  }

  /** Play one note: a quick fade in, then a slow fade out. */
  note(name, time, length, wave, volume) {
    this.tone({ from: frequency(name), time, length, wave, volume, out: this.musicGain });
  }

  /**
   * The basic building block: one oscillator, optionally sliding in pitch
   * from `from` to `to` hertz (that slide is what makes a "pew" or a "boing").
   */
  tone({ from, to = from, time, length, wave, volume, out }) {
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, time);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, time + length);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    osc.connect(gain);
    gain.connect(out);
    osc.start(time);
    osc.stop(time + length + 0.05);
  }

  // --- Sound effects ----------------------------------------------------------

  /** Play a sound effect by name. Unknown names are ignored. */
  sfx(name) {
    if (!this.context || this.paused) return;
    const t = this.context.currentTime;
    const out = this.sfxGain;
    const play = (from, to, length, wave, volume, delay = 0) => {
      this.tone({ from, to, time: t + delay, length, wave, volume, out });
    };
    const notes = (names, gap, wave, volume) => names.forEach((n, i) => {
      play(frequency(n), frequency(n), gap * 2, wave, volume, i * gap);
    });

    switch (name) {
      case 'jump': play(300, 620, 0.12, 'square', 0.08); break; // Rising "bwip"
      case 'stomp': play(240, 70, 0.14, 'triangle', 0.5); break; // A soft thud
      case 'fireball': play(900, 220, 0.2, 'sawtooth', 0.07); break; // "Pew"
      case 'fizzle': play(400, 150, 0.12, 'sine', 0.06); break;
      case 'burn': play(180, 60, 0.18, 'sawtooth', 0.12); break; // Enemy hit by fire
      case 'hurt': play(330, 110, 0.3, 'square', 0.12); break; // Falling "ow"
      case 'ember': notes(['E6', 'B6'], 0.06, 'sine', 0.2); break; // Two-note sparkle
      case 'lamp': notes(['C5', 'E5', 'G5'], 0.07, 'triangle', 0.25); break;
      case 'gate': notes(['C3', 'G3', 'C4'], 0.1, 'square', 0.08); break;
      case 'plate': play(800, 600, 0.05, 'square', 0.08); break; // Click
      case 'slow': play(600, 200, 0.4, 'sine', 0.2); break; // Pitch drops: time slows
      case 'doubleJump': play(500, 950, 0.12, 'triangle', 0.14); break; // Higher "bwip"
      case 'ice': play(1500, 700, 0.18, 'triangle', 0.1); break; // Icy "fsst"
      case 'freeze': notes(['E6', 'G6', 'B6'], 0.04, 'sine', 0.18); break; // Crystal tinkle
      case 'shatter': play(1300, 250, 0.15, 'square', 0.07); break;
      case 'orb': play(180, 420, 0.25, 'sine', 0.16); break; // Eerie rising "whoo"
      case 'geyser': play(140, 50, 0.7, 'sawtooth', 0.14); break; // Low rumble
      case 'teleport': play(260, 1100, 0.3, 'sine', 0.08); break;
      case 'summon': notes(['E3', 'D#3', 'E3', 'B2'], 0.08, 'sawtooth', 0.06); break;
      case 'bossDown': notes(['E4', 'B4', 'E5', 'G5', 'B5', 'E6'], 0.11, 'triangle', 0.3); break;
      case 'win': notes(['C5', 'E5', 'G5', 'C6', 'E6'], 0.1, 'triangle', 0.3); break;
      default: break;
    }
  }
}
