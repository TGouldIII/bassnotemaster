type VendorPitchAudio = HTMLAudioElement & {
  webkitPreservesPitch?: boolean;
  mozPreservesPitch?: boolean;
};

/** Keeps pitch stable while playbackRate changes, across browser engines. */
export function setPreservesPitch(audio: HTMLAudioElement, value: boolean): void {
  const el = audio as VendorPitchAudio;
  el.preservesPitch = value;
  el.webkitPreservesPitch = value;
  el.mozPreservesPitch = value;
}

export function createTrackAudio(): HTMLAudioElement {
  const audio = new Audio();
  audio.preload = 'auto';
  setPreservesPitch(audio, true);
  return audio;
}
