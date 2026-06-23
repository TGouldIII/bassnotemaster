import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { createTrackAudio } from '../../lib/audioElement';
import { formatTime } from '../../lib/format';
import { newId } from '../../lib/id';
import { pickRecordingMimeType } from '../../lib/recording';
import {
  deleteChunk as removeChunkFromDb,
  getTrack,
  listChunksForTrack,
  saveChunk as persistChunk,
  saveTrack,
} from '../../lib/storage';
import { decodeForWaveform } from '../../lib/waveform';
import type { Chunk, Track, TrackMeta } from '../../types';
import ChunkList from './ChunkList';
import Waveform from './Waveform';

interface LooperProps {
  openTrackId?: string | null;
  onOpened?: () => void;
}

export default function Looper({ openTrackId, onOpened }: LooperProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  if (audioRef.current === null) audioRef.current = createTrackAudio();
  const blobUrlRef = useRef<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const activeTrackIdRef = useRef<string | null>(null);

  const [track, setTrack] = useState<TrackMeta | null>(null);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [durationSec, setDurationSec] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopStart, setLoopStart] = useState<number | null>(null);
  const [loopEnd, setLoopEnd] = useState<number | null>(null);
  const [speed, setSpeed] = useState(1);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [chunkNameDraft, setChunkNameDraft] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current!;
    const onEnded = () => setIsPlaying(false);
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, []);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let lastUpdate = 0;
    const tick = (now: number) => {
      const audio = audioRef.current!;
      if (loopStart != null && loopEnd != null && audio.currentTime >= loopEnd - 0.01) {
        audio.currentTime = loopStart;
      }
      if (now - lastUpdate > 50) {
        setCurrentTime(audio.currentTime);
        lastUpdate = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, loopStart, loopEnd]);

  async function attachBlob(t: Track) {
    pause();
    activeTrackIdRef.current = t.id;
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    const url = URL.createObjectURL(t.blob);
    blobUrlRef.current = url;
    const audio = audioRef.current!;
    audio.src = url;
    audio.playbackRate = 1;

    setTrack({ id: t.id, name: t.name, createdAt: t.createdAt, durationSec: t.durationSec, mimeType: t.mimeType });
    setLoopStart(null);
    setLoopEnd(null);
    setSpeed(1);
    setCurrentTime(0);

    const decoded = await decodeForWaveform(t.blob);
    if (activeTrackIdRef.current !== t.id) return;
    setPeaks(decoded.peaks);
    setDurationSec(decoded.durationSec);
    if (Math.abs(decoded.durationSec - t.durationSec) > 0.01) {
      await saveTrack({ ...t, durationSec: decoded.durationSec });
    }

    const trackChunks = await listChunksForTrack(t.id);
    if (activeTrackIdRef.current !== t.id) return;
    setChunks(trackChunks);
  }

  useEffect(() => {
    if (!openTrackId) return;
    void (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const full = await getTrack(openTrackId);
        if (full) await attachBlob(full);
      } catch {
        setError('Could not open that track.');
      } finally {
        setIsLoading(false);
        onOpened?.();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openTrackId]);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const newTrack: Track = {
        id: newId(),
        name: file.name.replace(/\.[^./]+$/, '') || 'Imported track',
        createdAt: Date.now(),
        durationSec: 0,
        mimeType: file.type || 'audio/mpeg',
        blob: file,
      };
      await saveTrack(newTrack);
      await attachBlob(newTrack);
    } catch {
      setError('Could not load that audio file.');
    } finally {
      setIsLoading(false);
    }
  }

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickRecordingMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        void finishRecording(recorder.mimeType || mimeType || 'audio/webm');
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('Microphone access was denied or is unavailable.');
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setIsRecording(false);
  }

  async function finishRecording(mimeType: string) {
    const blob = new Blob(recordedChunksRef.current, { type: mimeType });
    recordedChunksRef.current = [];
    const newTrack: Track = {
      id: newId(),
      name: `Recording ${new Date().toLocaleString()}`,
      createdAt: Date.now(),
      durationSec: 0,
      mimeType,
      blob,
    };
    setIsLoading(true);
    try {
      await saveTrack(newTrack);
      await attachBlob(newTrack);
    } finally {
      setIsLoading(false);
    }
  }

  function play() {
    const audio = audioRef.current!;
    if (!audio.src) return;
    audio.playbackRate = speed;
    void audio.play();
    setIsPlaying(true);
  }

  function pause() {
    audioRef.current?.pause();
    setIsPlaying(false);
  }

  function togglePlay() {
    if (isPlaying) pause();
    else play();
  }

  function skip(delta: number) {
    const audio = audioRef.current!;
    audio.currentTime = Math.max(0, Math.min(durationSec, audio.currentTime + delta));
    setCurrentTime(audio.currentTime);
  }

  function setRegionClamped(start: number, end: number) {
    const s = Math.max(0, Math.min(start, durationSec));
    const e = Math.max(0, Math.min(end, durationSec));
    setLoopStart(Math.min(s, e));
    setLoopEnd(Math.max(s, e));
  }

  function markStart() {
    const t = audioRef.current!.currentTime;
    setRegionClamped(t, loopEnd ?? Math.min(durationSec, t + 2));
  }

  function markEnd() {
    const t = audioRef.current!.currentTime;
    setRegionClamped(loopStart ?? Math.max(0, t - 2), t);
  }

  function clearLoop() {
    setLoopStart(null);
    setLoopEnd(null);
  }

  function jumpToLoopStart() {
    if (loopStart == null) return;
    audioRef.current!.currentTime = loopStart;
    setCurrentTime(loopStart);
  }

  function handleSeek(t: number) {
    audioRef.current!.currentTime = t;
    setCurrentTime(t);
  }

  function onSpeedChange(v: number) {
    setSpeed(v);
    audioRef.current!.playbackRate = v;
  }

  async function saveCurrentChunk() {
    if (!track || loopStart == null || loopEnd == null) return;
    const chunk: Chunk = {
      id: newId(),
      trackId: track.id,
      name: chunkNameDraft.trim() || `Phrase ${chunks.length + 1}`,
      startSec: loopStart,
      endSec: loopEnd,
      speed,
      createdAt: Date.now(),
    };
    await persistChunk(chunk);
    setChunks((prev) => [...prev, chunk]);
    setChunkNameDraft('');
  }

  function playChunk(chunk: Chunk) {
    setLoopStart(chunk.startSec);
    setLoopEnd(chunk.endSec);
    setSpeed(chunk.speed);
    const audio = audioRef.current!;
    audio.currentTime = chunk.startSec;
    audio.playbackRate = chunk.speed;
    setCurrentTime(chunk.startSec);
    void audio.play();
    setIsPlaying(true);
  }

  async function deleteChunkHandler(chunk: Chunk) {
    await removeChunkFromDb(chunk.id);
    setChunks((prev) => prev.filter((c) => c.id !== chunk.id));
  }

  return (
    <div>
      <div className="card">
        <h2>Looper</h2>
        <p className="muted">
          Import a recording of a solo or record it live, then slow it down without changing
          pitch and loop any section.
        </p>
        <div className="btn-row">
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            📂 Import audio
            <input type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleFileChange} />
          </label>
          {!isRecording ? (
            <button className="btn" onClick={startRecording}>
              🎙 Record
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stopRecording}>
              <span className="record-dot" />
              Stop recording
            </button>
          )}
        </div>
        {error && <p className="muted" style={{ color: 'var(--bad)' }}>{error}</p>}
        {isLoading && <p className="muted">Loading…</p>}
      </div>

      {track && (
        <>
          <div className="card">
            <h2>{track.name}</h2>
            <Waveform
              peaks={peaks}
              durationSec={durationSec}
              currentTime={currentTime}
              loopStart={loopStart}
              loopEnd={loopEnd}
              onSeek={handleSeek}
              onSetRegion={setRegionClamped}
            />
            <div className="time-row">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(durationSec)}</span>
            </div>
            <p className="muted">
              Drag across the waveform to select a loop region. Drag the green/red markers to
              fine-tune it.
            </p>

            <div className="btn-row" style={{ marginTop: '0.6rem' }}>
              <button className="btn" onClick={() => skip(-5)}>
                « 5s
              </button>
              <button className="btn btn-primary" onClick={togglePlay}>
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button className="btn" onClick={() => skip(5)}>
                5s »
              </button>
              <button className="btn" onClick={jumpToLoopStart} disabled={loopStart == null}>
                ⏮ Loop start
              </button>
            </div>

            <div className="btn-row" style={{ marginTop: '0.5rem' }}>
              <button className="btn" onClick={markStart}>
                Set loop start
              </button>
              <button className="btn" onClick={markEnd}>
                Set loop end
              </button>
              <button className="btn btn-danger" onClick={clearLoop} disabled={loopStart == null && loopEnd == null}>
                Clear loop
              </button>
            </div>

            <div className="slider-row">
              <span className="muted">Speed</span>
              <input
                type="range"
                min={0.25}
                max={1.25}
                step={0.05}
                value={speed}
                onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
              />
              <span className="pill">{Math.round(speed * 100)}%</span>
            </div>
          </div>

          <div className="card">
            <h2>Save this phrase</h2>
            <p className="muted">
              Mark a loop region above, then save it to build a chunked practice list for this
              track.
            </p>
            <div className="btn-row">
              <input
                type="text"
                placeholder={`Phrase ${chunks.length + 1}`}
                value={chunkNameDraft}
                onChange={(e) => setChunkNameDraft(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: '8rem',
                  padding: '0.6rem',
                  borderRadius: '0.6rem',
                  border: '1px solid var(--border)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--text)',
                }}
              />
              <button className="btn btn-good" onClick={saveCurrentChunk} disabled={loopStart == null || loopEnd == null}>
                Save phrase
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Saved phrases</h2>
            <ChunkList chunks={chunks} onPlay={playChunk} onDelete={deleteChunkHandler} />
          </div>
        </>
      )}

      {!track && !isLoading && (
        <div className="empty-state">
          <p>Import an audio file or record one to get started.</p>
        </div>
      )}
    </div>
  );
}
