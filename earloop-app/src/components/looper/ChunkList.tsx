import type { Chunk } from '../../types';
import { formatTime } from '../../lib/format';

export default function ChunkList({
  chunks,
  onPlay,
  onDelete,
}: {
  chunks: Chunk[];
  onPlay: (chunk: Chunk) => void;
  onDelete: (chunk: Chunk) => void;
}) {
  if (chunks.length === 0) {
    return <p className="muted">No saved phrases yet. Loop a section, then save it as a phrase below.</p>;
  }

  return (
    <div>
      {chunks.map((chunk) => (
        <div className="chunk-item" key={chunk.id}>
          <div>
            <strong>{chunk.name}</strong>
            <div className="meta">
              {formatTime(chunk.startSec)} – {formatTime(chunk.endSec)} · {Math.round(chunk.speed * 100)}% speed
            </div>
          </div>
          <div className="btn-row">
            <button className="btn btn-good" onClick={() => onPlay(chunk)}>
              ▶
            </button>
            <button className="btn btn-danger" onClick={() => onDelete(chunk)}>
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
