import type { Chunk, Track, TrackMeta } from '../types';

const DB_NAME = 'earloop-db';
const DB_VERSION = 1;
const TRACKS_STORE = 'tracks';
const CHUNKS_STORE = 'chunks';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TRACKS_STORE)) {
        db.createObjectStore(TRACKS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(CHUNKS_STORE)) {
        const store = db.createObjectStore(CHUNKS_STORE, { keyPath: 'id' });
        store.createIndex('trackId', 'trackId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function withStore<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest | void
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = fn(store);
    tx.oncomplete = () => resolve((req as IDBRequest)?.result as T);
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveTrack(track: Track): Promise<void> {
  await withStore(TRACKS_STORE, 'readwrite', (store) => store.put(track));
}

export async function getTrack(id: string): Promise<Track | undefined> {
  return withStore<Track | undefined>(TRACKS_STORE, 'readonly', (store) => store.get(id));
}

export async function listTracks(): Promise<TrackMeta[]> {
  const all = await withStore<Track[]>(TRACKS_STORE, 'readonly', (store) => store.getAll());
  return (all || [])
    .map(({ id, name, createdAt, durationSec, mimeType }) => ({ id, name, createdAt, durationSec, mimeType }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteTrack(id: string): Promise<void> {
  await withStore(TRACKS_STORE, 'readwrite', (store) => store.delete(id));
  const chunks = await listChunksForTrack(id);
  await Promise.all(chunks.map((c) => deleteChunk(c.id)));
}

export async function renameTrack(id: string, name: string): Promise<void> {
  const track = await getTrack(id);
  if (!track) return;
  await saveTrack({ ...track, name });
}

export async function saveChunk(chunk: Chunk): Promise<void> {
  await withStore(CHUNKS_STORE, 'readwrite', (store) => store.put(chunk));
}

export async function listChunksForTrack(trackId: string): Promise<Chunk[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CHUNKS_STORE, 'readonly');
    const index = tx.objectStore(CHUNKS_STORE).index('trackId');
    const req = index.getAll(trackId);
    req.onsuccess = () => resolve((req.result as Chunk[]).sort((a, b) => a.createdAt - b.createdAt));
    req.onerror = () => reject(req.error);
  });
}

export async function listAllChunks(): Promise<Chunk[]> {
  const all = await withStore<Chunk[]>(CHUNKS_STORE, 'readonly', (store) => store.getAll());
  return (all || []).sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteChunk(id: string): Promise<void> {
  await withStore(CHUNKS_STORE, 'readwrite', (store) => store.delete(id));
}
