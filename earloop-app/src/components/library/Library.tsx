import { useEffect, useState } from 'react';
import { formatTime } from '../../lib/format';
import { deleteTrack, listAllChunks, listTracks, renameTrack } from '../../lib/storage';
import type { Chunk, TrackMeta } from '../../types';

export default function Library({ onOpenTrack }: { onOpenTrack: (trackId: string) => void }) {
  const [tracks, setTracks] = useState<TrackMeta[]>([]);
  const [chunksByTrack, setChunksByTrack] = useState<Record<string, Chunk[]>>({});
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const [trackList, allChunks] = await Promise.all([listTracks(), listAllChunks()]);
    setTracks(trackList);
    const grouped: Record<string, Chunk[]> = {};
    for (const chunk of allChunks) {
      (grouped[chunk.trackId] ??= []).push(chunk);
    }
    setChunksByTrack(grouped);
    setLoading(false);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function handleRename(track: TrackMeta) {
    const name = window.prompt('Rename track', track.name);
    if (!name || name === track.name) return;
    await renameTrack(track.id, name);
    void refresh();
  }

  async function handleDelete(track: TrackMeta) {
    if (!window.confirm(`Delete "${track.name}" and all its saved phrases?`)) return;
    await deleteTrack(track.id);
    void refresh();
  }

  if (loading) {
    return <p className="muted">Loading library…</p>;
  }

  if (tracks.length === 0) {
    return (
      <div className="card">
        <h2>Library</h2>
        <div className="empty-state">
          <p>No tracks yet. Import or record audio in the Looper to start building your library.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>Library</h2>
        <p className="muted">Your imported and recorded tracks, with the phrases you've saved for practice.</p>
      </div>
      {tracks.map((track) => {
        const trackChunks = chunksByTrack[track.id] || [];
        return (
          <div className="track-item" key={track.id}>
            <div onClick={() => onOpenTrack(track.id)} style={{ cursor: 'pointer', flex: 1 }}>
              <strong>{track.name}</strong>
              <div className="meta muted">
                {formatTime(track.durationSec)} · {trackChunks.length} phrase{trackChunks.length === 1 ? '' : 's'}
              </div>
            </div>
            <div className="btn-row">
              <button className="btn" onClick={() => handleRename(track)}>
                ✎
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(track)}>
                ✕
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
