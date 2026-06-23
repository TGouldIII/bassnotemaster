import { midiToFreq } from './theory';

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  return ctx;
}

function playTone(freq: number, startTime: number, duration: number, gain = 0.25): void {
  const audioCtx = getCtx();
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  osc.connect(env);
  env.connect(audioCtx.destination);

  const attack = 0.015;
  const release = 0.12;
  env.gain.setValueAtTime(0, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + attack);
  env.gain.setValueAtTime(gain, Math.max(startTime + attack, startTime + duration - release));
  env.gain.linearRampToValueAtTime(0, startTime + duration);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/** Plays a single MIDI note immediately. */
export function playNote(midi: number, duration = 0.9): void {
  const audioCtx = getCtx();
  playTone(midiToFreq(midi), audioCtx.currentTime, duration);
}

/** Plays two notes one after another (melodic interval). */
export function playSequence(midiNotes: number[], noteDuration = 0.7, gap = 0.15): void {
  const audioCtx = getCtx();
  let t = audioCtx.currentTime + 0.05;
  for (const midi of midiNotes) {
    playTone(midiToFreq(midi), t, noteDuration);
    t += noteDuration + gap;
  }
}

/** Plays several notes simultaneously (a chord). */
export function playChord(midiNotes: number[], duration = 1.4): void {
  const audioCtx = getCtx();
  const startTime = audioCtx.currentTime + 0.05;
  for (const midi of midiNotes) {
    playTone(midiToFreq(midi), startTime, duration, 0.18);
  }
}

/** Approximate duration in ms of the I-IV-V-I cadence played by playRootReference. */
export const REFERENCE_CADENCE_MS = 2300;

/** Plays a short I-IV-V-I cadence to establish a tonal center. */
export function playRootReference(rootMidi: number): void {
  const audioCtx = getCtx();
  let t = audioCtx.currentTime + 0.05;
  const chordDur = 0.5;
  // I - IV - V - I (root position triads) to establish the key center.
  const progression = [
    [0, 4, 7],
    [5, 9, 12],
    [7, 11, 14],
    [0, 4, 7],
  ];
  for (const triad of progression) {
    for (const semis of triad) {
      playTone(midiToFreq(rootMidi + semis), t, chordDur, 0.15);
    }
    t += chordDur + 0.05;
  }
}
