export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToName(midi: number): string {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

export interface IntervalDef {
  name: string;
  semitones: number;
  label: string;
}

export const INTERVALS: IntervalDef[] = [
  { name: 'm2', semitones: 1, label: 'Minor 2nd' },
  { name: 'M2', semitones: 2, label: 'Major 2nd' },
  { name: 'm3', semitones: 3, label: 'Minor 3rd' },
  { name: 'M3', semitones: 4, label: 'Major 3rd' },
  { name: 'P4', semitones: 5, label: 'Perfect 4th' },
  { name: 'TT', semitones: 6, label: 'Tritone' },
  { name: 'P5', semitones: 7, label: 'Perfect 5th' },
  { name: 'm6', semitones: 8, label: 'Minor 6th' },
  { name: 'M6', semitones: 9, label: 'Major 6th' },
  { name: 'm7', semitones: 10, label: 'Minor 7th' },
  { name: 'M7', semitones: 11, label: 'Major 7th' },
  { name: 'P8', semitones: 12, label: 'Octave' },
];

export interface ChordDef {
  name: string;
  intervals: number[];
  label: string;
}

export const CHORDS: ChordDef[] = [
  { name: 'major', intervals: [0, 4, 7], label: 'Major' },
  { name: 'minor', intervals: [0, 3, 7], label: 'Minor' },
  { name: 'dim', intervals: [0, 3, 6], label: 'Diminished' },
  { name: 'aug', intervals: [0, 4, 8], label: 'Augmented' },
  { name: 'maj7', intervals: [0, 4, 7, 11], label: 'Major 7th' },
  { name: 'min7', intervals: [0, 3, 7, 10], label: 'Minor 7th' },
  { name: 'dom7', intervals: [0, 4, 7, 10], label: 'Dominant 7th' },
  { name: 'm7b5', intervals: [0, 3, 6, 10], label: 'Half-Diminished 7th' },
];

// Scale degrees within a major scale, used for the functional "relative pitch" drill.
export const SCALE_DEGREES = [
  { name: '1', semitones: 0, label: 'Root (Do)' },
  { name: '2', semitones: 2, label: '2nd (Re)' },
  { name: '3', semitones: 4, label: '3rd (Mi)' },
  { name: '4', semitones: 5, label: '4th (Fa)' },
  { name: '5', semitones: 7, label: '5th (Sol)' },
  { name: '6', semitones: 9, label: '6th (La)' },
  { name: '7', semitones: 11, label: '7th (Ti)' },
];

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
