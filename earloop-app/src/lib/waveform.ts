let decodeCtx: AudioContext | null = null;

function getDecodeCtx(): AudioContext {
  if (!decodeCtx) decodeCtx = new AudioContext();
  return decodeCtx;
}

export interface DecodedAudio {
  durationSec: number;
  peaks: number[];
}

/** Decodes a blob and produces a fixed-resolution array of peak amplitudes (0..1) for waveform drawing. */
export async function decodeForWaveform(blob: Blob, bucketCount = 600): Promise<DecodedAudio> {
  const arrayBuffer = await blob.arrayBuffer();
  const audioCtx = getDecodeCtx();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
  const channel = audioBuffer.getChannelData(0);
  const samplesPerBucket = Math.max(1, Math.floor(channel.length / bucketCount));
  const peaks: number[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const start = i * samplesPerBucket;
    const end = Math.min(channel.length, start + samplesPerBucket);
    let max = 0;
    for (let j = start; j < end; j++) {
      const v = Math.abs(channel[j]);
      if (v > max) max = v;
    }
    peaks.push(max);
  }
  return { durationSec: audioBuffer.duration, peaks };
}
