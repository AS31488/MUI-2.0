'use client';

import { useState } from 'react';
import { Play, Disc, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AudioPlayer from '@/components/AudioPlayer';

export default function HomePage() {
  const [category, setCategory] = useState('song');
  const [results, setResults] = useState([]);
  const [albumTracks, setAlbumTracks] = useState(null);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (query, selectedCategory) => {
    setLoading(true);
    setError('');
    setAlbumTracks(null);
    setSelectedAlbum(null);

    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&category=${selectedCategory}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setResults(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = async (item, index, list) => {
    if (item.type === 'album') {
      setLoading(true);
      setError('');
      setSelectedAlbum(item);
      try {
        const res = await fetch(`/api/album?playlistId=${encodeURIComponent(item.id)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load album');
        setAlbumTracks(data.tracks || []);
        if (data.tracks?.length > 0) {
          setQueue(data.tracks);
          setCurrentIndex(0);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // Play song directly in audio-only player
      setQueue(list);
      setCurrentIndex(index);
    }
  };

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null;

  return (
    <div className="pb-28">
      <Navbar
        category={category}
        onCategoryChange={setCategory}
        onSearch={handleSearch}
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && (
          <p className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Searching YouTube Music catalog...
          </p>
        )}

        {/* Album Tracklist View */}
        {!loading && albumTracks && selectedAlbum && (
          <div>
            <button
              onClick={() => {
                setAlbumTracks(null);
                setSelectedAlbum(null);
              }}
              className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to albums
            </button>

            <div className="mb-6 flex items-center gap-4">
              <img
                src={selectedAlbum.thumbnail}
                alt={selectedAlbum.title}
                className="h-24 w-24 rounded-lg object-cover shadow"
              />
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
                  Album
                </span>
                <h1 className="text-xl font-bold">{selectedAlbum.title}</h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {selectedAlbum.artist}
                </p>
              </div>
            </div>

            <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {albumTracks.map((track, idx) => {
                const active = currentTrack?.id === track.id;
                return (
                  <button
                    key={`${track.id}-${idx}`}
                    onClick={() => handleItemClick(track, idx, albumTracks)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      active ? 'bg-red-50/70 dark:bg-red-950/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs text-zinc-400">{idx + 1}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{track.title}</p>
                        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {track.artist}
                        </p>
                      </div>
                    </div>
                    <Play className="h-4 w-4 shrink-0 text-red-600" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search Results Grid */}
        {!loading && !albumTracks && results.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {results.map((item, idx) => {
              const isPlayingThis = currentTrack?.id === item.id;
              return (
                <button
                  key={`${item.id}-${idx}`}
                  onClick={() => handleItemClick(item, idx, results)}
                  className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                    {/* Square crop turns 16:9 YouTube thumbnails into album-style art */}
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition ${
                        isPlayingThis
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {item.type === 'album' ? (
                        <Disc className="h-5 w-5" />
                      ) : (
                        <Play className="ml-0.5 h-5 w-5" />
                      )}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {item.artist}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !albumTracks && results.length === 0 && !error && (
          <div className="py-20 text-center">
            <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
              Search for a song, album, or artist above
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Audio-only playback • Video frames are hidden automatically
            </p>
          </div>
        )}
      </main>

      <AudioPlayer
        currentTrack={currentTrack}
        hasPrev={currentIndex > 0}
        hasNext={currentIndex >= 0 && currentIndex < queue.length - 1}
        onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        onNext={() =>
          setCurrentIndex((i) => (i < queue.length - 1 ? i + 1 : i))
        }
      />
    </div>
  );
}