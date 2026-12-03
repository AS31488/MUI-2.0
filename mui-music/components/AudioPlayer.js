'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';

export default function AudioPlayer({ currentTrack, onNext, onPrev, hasNext, hasPrev }) {
  const playerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);

  // Load YouTube IFrame API script once
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      initPlayer();
      return;
    }

    const existingScript = document.getElementById('yt-iframe-api');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'yt-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = () => {
      initPlayer();
    };
  }, []);

  const initPlayer = () => {
    if (playerRef.current) return;
    playerRef.current = new window.YT.Player('yt-audio-only-engine', {
      height: '1',
      width: '1',
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
      },
      events: {
        onReady: (e) => {
          e.target.setVolume(volume);
          setIsReady(true);
        },
        onStateChange: (e) => {
          // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
          if (e.data === 1) {
            setIsPlaying(true);
            setDuration(e.target.getDuration() || 0);
          } else if (e.data === 2) {
            setIsPlaying(false);
          } else if (e.data === 0) {
            setIsPlaying(false);
            if (onNext) onNext();
          }
        },
      },
    });
  };

  // Load new song ID whenever currentTrack changes
  useEffect(() => {
    if (isReady && playerRef.current && currentTrack?.id) {
      setCurrentTime(0);
      playerRef.current.loadVideoById(currentTrack.id);
    }
  }, [currentTrack, isReady]);

  // Update playback progress bar
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (playerRef.current?.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime());
        setDuration(playerRef.current.getDuration() || 0);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!playerRef.current || !isReady) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const handleSeek = (e) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    playerRef.current?.seekTo(newTime, true);
  };

  const handleVolume = (e) => {
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    playerRef.current?.unMute();
    playerRef.current?.setVolume(val);
  };

  const toggleMute = () => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      playerRef.current.setVolume(volume || 50);
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  };

  const formatTime = (sec) => {
    if (!sec || Number.isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <>
      {/* Hidden off-screen YouTube iframe (audio-only experience, no video shown) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
      >
        <div id="yt-audio-only-engine" />
      </div>

      {/* Bottom Audio Bar */}
      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {/* Track Info */}
            <div className="flex items-center gap-3 sm:w-1/3">
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                className="h-12 w-12 rounded-md object-cover shadow"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentTrack.title}
                </p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            {/* Playback & Scrubber Controls */}
            <div className="flex flex-1 flex-col items-center gap-1">
              <div className="flex items-center gap-4">
                <button
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="text-zinc-700 hover:text-black disabled:opacity-30 dark:text-zinc-300 dark:hover:text-white"
                >
                  <SkipBack className="h-5 w-5" />
                </button>
                <button
                  onClick={togglePlay}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-500"
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
                </button>
                <button
                  onClick={onNext}
                  disabled={!hasNext}
                  className="text-zinc-700 hover:text-black disabled:opacity-30 dark:text-zinc-300 dark:hover:text-white"
                >
                  <SkipForward className="h-5 w-5" />
                </button>
              </div>

              <div className="flex w-full max-w-md items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="h-1 flex-1 cursor-pointer accent-red-600"
                />
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Volume */}
            <div className="hidden items-center justify-end gap-2 sm:flex sm:w-1/3">
              <button
                onClick={toggleMute}
                className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              >
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={handleVolume}
                className="h-1 w-24 cursor-pointer accent-red-600"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}