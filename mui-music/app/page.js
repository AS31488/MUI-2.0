'use client';

import { useState } from 'react';
import { Play, Disc3, ArrowLeft, Volume2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import AudioPlayer from '@/components/AudioPlayer';

const CHIPS = [
  { id: 'song', label: 'Songs' },
  { id: 'album', label: 'Albums' },
  { id: 'artist', label: 'Artists' },
];

export default function HomePage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('song');
  const [results, setResults] = useState([]);
  const [albumTracks, setAlbumTracks] = useState(null);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (searchTerm, selectedCategory) => {
    setLoading(true);
    setError('');
    setAlbumTracks(null);
    setSelectedAlbum(null);

    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(searchTerm)}&category=${selectedCategory}`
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

  const handleCategoryChange = (newCat) => {
    if (newCat === 'home') {
      setAlbumTracks(null);
      setSelectedAlbum(null);
      setResults([]);
      setQuery('');
      return;
    }
    setCategory(newCat);
    if (query.trim()) {
      handleSearch(query.trim(), newCat);
    }
  };

  const handleItemClick = async (item, index, list) => {
    if (item.type === 'album') {
      setLoading(true);
      setError('');
      setSelectedAlbum(item);
      try {
        const res = await fetch(
          `/api/album?playlistId=${encodeURIComponent(item.id)}`
        );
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
      setQueue(list);
      setCurrentIndex(index);
    }
  };

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] : null;
  const activeNav = results.length === 0 && !albumTracks ? 'home' : category;

  return (
    <div className="min-h-screen bg-white text-[#0f0f0f] dark:bg-[#0f0f0f] dark:text-[#f1f1f1]">
      <Navbar
        query={query}
        onQueryChange={setQuery}
        category={category}
        onSearch={handleSearch}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        onResetHome={() => handleCategoryChange('home')}
      />

      <Sidebar
        collapsed={sidebarCollapsed}
        activeView={activeNav}
        onSelectNav={handleCategoryChange}
        queueCount={queue.length}
      />

      {/* Main Content Area offset for fixed header & collapsible sidebar */}
      <div
        className={`pt-14 pb-28 transition-all duration-200 ${
          sidebarCollapsed ? 'md:pl-[72px]' : 'md:pl-60'
        }`}
      >
        {/* Sticky YouTube Chip Bar */}
        <div className="sticky top-14 z-10 flex items-center gap-3 overflow-x-auto bg-white/90 px-4 py-3 backdrop-blur-md dark:bg-[#0f0f0f]/90 sm:px-6">
          {CHIPS.map((chip) => {
            const active = category === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => handleCategoryChange(chip.id)}
                className={`shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#0f0f0f] text-white dark:bg-[#f1f1f1] dark:text-[#0f0f0f]'
                    : 'bg-[#f2f2f2] text-[#0f0f0f] hover:bg-[#e5e5e5] dark:bg-[#272727] dark:text-[#f1f1f1] dark:hover:bg-[#3f3f3f]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
          {error && (
            <div className="mb-6 rounded-xl border border-[#ff0033]/30 bg-[#ff0033]/10 px-4 py-3 text-sm text-[#cc0029] dark:text-[#ff6b81]">
              {error}
            </div>
          )}

          {/* YouTube-style Shimmer Skeleton Loading Grid */}
          {loading && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="mb-3 aspect-square w-full rounded-xl bg-[#f2f2f2] dark:bg-[#272727]" />
                  <div className="mb-2 h-4 w-4/5 rounded bg-[#f2f2f2] dark:bg-[#272727]" />
                  <div className="h-3 w-1/2 rounded bg-[#f2f2f2] dark:bg-[#272727]" />
                </div>
              ))}
            </div>
          )}

          {/* Album Tracklist View with Ambient Header */}
          {!loading && albumTracks && selectedAlbum && (
            <div>
              <button
                onClick={() => {
                  setAlbumTracks(null);
                  setSelectedAlbum(null);
                }}
                className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-[#606060] transition hover:bg-black/5 hover:text-[#0f0f0f] dark:text-[#aaaaaa] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to results
              </button>

              {/* Ambient Glow Banner */}
              <div className="relative mb-8 overflow-hidden rounded-2xl bg-[#f8f8f8] p-6 dark:bg-[#1a1a1a]">
                <img
                  src={selectedAlbum.thumbnail}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-15 blur-3xl dark:opacity-25"
                />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end">
                  <img
                    src={selectedAlbum.thumbnail}
                    alt={selectedAlbum.title}
                    className="h-40 w-40 shrink-0 rounded-xl object-cover shadow-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#606060] dark:text-[#aaaaaa]">
                      Album • {albumTracks.length} songs
                    </span>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {selectedAlbum.title}
                    </h1>
                    <p className="mt-1 text-sm text-[#606060] dark:text-[#aaaaaa]">
                      {selectedAlbum.artist}
                    </p>
                    {albumTracks.length > 0 && (
                      <button
                        onClick={() =>
                          handleItemClick(albumTracks[0], 0, albumTracks)
                        }
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0f0f0f] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-[#f1f1f1] dark:text-[#0f0f0f]"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Play all
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Clean Borderless Track Rows */}
              <div className="flex flex-col">
                {albumTracks.map((track, idx) => {
                  const active = currentTrack?.id === track.id;
                  return (
                    <button
                      key={`${track.id}-${idx}`}
                      onClick={() => handleItemClick(track, idx, albumTracks)}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? 'bg-[#f2f2f2] dark:bg-[#272727]'
                          : 'hover:bg-[#f2f2f2]/80 dark:hover:bg-[#1f1f1f]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex w-6 justify-center text-xs font-medium text-[#606060] dark:text-[#aaaaaa]">
                          {active ? (
                            <Volume2 className="h-4 w-4 text-[#ff0033]" />
                          ) : (
                            <>
                              <span className="group-hover:hidden">
                                {idx + 1}
                              </span>
                              <Play className="hidden h-4 w-4 fill-current text-[#0f0f0f] group-hover:block dark:text-white" />
                            </>
                          )}
                        </span>

                        <img
                          src={track.thumbnail}
                          alt={track.title}
                          className="h-10 w-10 shrink-0 rounded-md object-cover"
                        />

                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              active ? 'text-[#ff0033]' : ''
                            }`}
                          >
                            {track.title}
                          </p>
                          <p className="truncate text-xs text-[#606060] dark:text-[#aaaaaa]">
                            {track.artist}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Borderless YouTube Media Grid */}
          {!loading && !albumTracks && results.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {results.map((item, idx) => {
                const isPlayingThis = currentTrack?.id === item.id;
                return (
                  <button
                    key={`${item.id}-${idx}`}
                    onClick={() => handleItemClick(item, idx, results)}
                    className="group flex flex-col text-left focus:outline-none"
                  >
                    <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-xl bg-[#f2f2f2] dark:bg-[#212121]">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />

                      {/* Hover Scrim & Action Button */}
                      <div
                        className={`absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-3 transition-opacity ${
                          isPlayingThis
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/75 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-[#ff0033]">
                          {item.type === 'album' ? (
                            <Disc3 className="h-5 w-5" />
                          ) : isPlayingThis ? (
                            <Volume2 className="h-5 w-5 text-[#ff0033]" />
                          ) : (
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          )}
                        </span>
                      </div>
                    </div>

                    <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-[#0f0f0f] dark:text-[#f1f1f1]">
                      {item.title}
                    </p>
                    <p className="mt-1 truncate text-[13px] text-[#606060] dark:text-[#aaaaaa]">
                      {item.type === 'album' ? 'Album • ' : ''}
                      {item.artist}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Clean Empty State */}
          {!loading && !albumTracks && results.length === 0 && !error && (
            <div className="mx-auto mt-16 max-w-md rounded-2xl border border-black/10 bg-[#f8f8f8] px-6 py-10 text-center dark:border-white/10 dark:bg-[#181818]">
              <h2 className="text-xl font-bold tracking-tight">
                Try searching to get started
              </h2>
              <p className="mt-2 text-sm text-[#606060] dark:text-[#aaaaaa]">
                Search for songs, albums, or artists above. Tracks stream in
                audio-only mode with videos automatically hidden.
              </p>
            </div>
          )}
        </main>
      </div>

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