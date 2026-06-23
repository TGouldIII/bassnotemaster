export interface Track {
  id: string;
  name: string;
  createdAt: number;
  durationSec: number;
  mimeType: string;
  blob: Blob;
}

export interface TrackMeta {
  id: string;
  name: string;
  createdAt: number;
  durationSec: number;
  mimeType: string;
}

export interface Chunk {
  id: string;
  trackId: string;
  name: string;
  startSec: number;
  endSec: number;
  speed: number;
  createdAt: number;
}

export type DrillKind = 'interval' | 'scaleDegree' | 'chord';

export interface DrillResult {
  correct: number;
  total: number;
  streak: number;
  bestStreak: number;
}
