import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

interface WaveformProps {
  peaks: number[];
  durationSec: number;
  currentTime: number;
  loopStart: number | null;
  loopEnd: number | null;
  onSeek: (t: number) => void;
  onSetRegion: (start: number, end: number) => void;
}

const HANDLE_HIT_PX = 18;

export default function Waveform({
  peaks,
  durationSec,
  currentTime,
  loopStart,
  loopEnd,
  onSeek,
  onSetRegion,
}: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ mode: 'create' | 'start' | 'end'; anchorTime: number } | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const height = 110;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (loopStart != null && loopEnd != null && durationSec > 0) {
      const x1 = (loopStart / durationSec) * width;
      const x2 = (loopEnd / durationSec) * width;
      ctx.fillStyle = 'rgba(124, 92, 255, 0.22)';
      ctx.fillRect(x1, 0, x2 - x1, height);
    }

    const mid = height / 2;
    if (peaks.length > 0) {
      const barWidth = width / peaks.length;
      ctx.fillStyle = '#A78BFA';
      peaks.forEach((p, i) => {
        const barHeight = Math.max(2, p * (height - 10));
        const x = i * barWidth;
        ctx.fillRect(x, mid - barHeight / 2, Math.max(1, barWidth - 1), barHeight);
      });
    }

    if (loopStart != null && durationSec > 0) {
      const x = (loopStart / durationSec) * width;
      ctx.fillStyle = '#34D399';
      ctx.fillRect(x - 1.5, 0, 3, height);
    }
    if (loopEnd != null && durationSec > 0) {
      const x = (loopEnd / durationSec) * width;
      ctx.fillStyle = '#FB7185';
      ctx.fillRect(x - 1.5, 0, 3, height);
    }

    if (durationSec > 0) {
      const x = (currentTime / durationSec) * width;
      ctx.fillStyle = '#F1EEFB';
      ctx.fillRect(x - 1, 0, 2, height);
    }
  }, [peaks, width, durationSec, currentTime, loopStart, loopEnd]);

  function timeFromClientX(clientX: number): number {
    const el = wrapRef.current;
    if (!el || durationSec === 0) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return ratio * durationSec;
  }

  function pxPerSecond(): number {
    const el = wrapRef.current;
    if (!el || durationSec === 0) return 0;
    return el.getBoundingClientRect().width / durationSec;
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const t = timeFromClientX(e.clientX);
    const pps = pxPerSecond();
    const hitSec = pps > 0 ? HANDLE_HIT_PX / pps : Infinity;

    if (loopStart != null && Math.abs(t - loopStart) < hitSec) {
      dragRef.current = { mode: 'start', anchorTime: t };
    } else if (loopEnd != null && Math.abs(t - loopEnd) < hitSec) {
      dragRef.current = { mode: 'end', anchorTime: t };
    } else {
      dragRef.current = { mode: 'create', anchorTime: t };
    }
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const t = timeFromClientX(e.clientX);
    if (drag.mode === 'start') {
      const end = loopEnd ?? durationSec;
      onSetRegion(Math.min(t, end - 0.05), end);
    } else if (drag.mode === 'end') {
      const start = loopStart ?? 0;
      onSetRegion(start, Math.max(t, start + 0.05));
    } else {
      onSetRegion(Math.min(drag.anchorTime, t), Math.max(drag.anchorTime, t));
    }
  }

  function handlePointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const t = timeFromClientX(e.clientX);
    const pps = pxPerSecond();
    const movedFar = Math.abs(t - drag.anchorTime) * pps > 6;
    if (drag.mode === 'create' && !movedFar) {
      onSeek(t);
    }
    dragRef.current = null;
  }

  return (
    <div
      className="waveform-wrap"
      ref={wrapRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
