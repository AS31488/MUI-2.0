'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function AudioPlayer({
  currentTrack,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
}) {
  const playerRef = useRef(null);
  const onNextRef = useRef(onNext);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);

  // Keep latest onNext callback inside YouTube iframe event listener
  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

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
          if (e.data === 1) {
            setIsPlaying(true);
            setDuration(e.target.getDuration() || 0);
          } else if (e.data === 2) {
            setIsPlaying(false);
          } else if (e.data === 0) {
            setIsPlaying(false);
            if (onNextRef.current) onNextRef.current();
          }
        },
      },
    });
  };

  useEffect(() => {
    if (isReady && playerRef.current && currentTrack?.id) {
      setCurrentTime(0);
      playerRef.current.loadVideoById(currentTrack.id);
    }
  }, [currentTrack, isReady]);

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

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {/* Hidden off-screen YouTube audio engine */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
      >
        <div id="yt-audio-only-engine" />
      </div>

      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md dark:bg-[#212121]/95">
          {/* Full-width top-edge YouTube Red-Magenta progress scrubber */}
          <div className="group relative h-1 w-full cursor-pointer bg-black/10 transition-all hover:h-1.5 dark:bg-white/15">
            <div
              className="pointer-events-none h-full bg-gradient-to-r from-[#ff0033] to-[#ff0066]"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff0033] opacity-0 shadow transition-opacity group-hover:opacity-100"
              style={{ left: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek track"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-6">
            {/* Left: Transport Controls & Timestamp */}
            <div className="flex items-center gap-3 sm:w-1/3">
              <button
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="Previous track"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#0f0f0f] transition hover:bg-black/10 disabled:opacity-30 dark:text-white dark:hover:bg-white/10"
              >
                <SkipBack className="h-5 w-5 fill-current" />
              </button>

              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#0f0f0f] transition hover:bg-black/10 dark:text-white dark:hover:bg-white/10"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                )}
              </button>

              <button
                onClick={onNext}
                disabled={!hasNext}
                aria-label="Next track"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#0f0f0f] transition hover:bg-black/10 disabled:opacity-30 dark:text-white dark:hover:bg-white/10"
              >
                <SkipForward className="h-5 w-5 fill-current" />
              </button>

              <span className="ml-1 hidden text-xs tabular-nums text-[#606060] dark:text-[#aaaaaa] sm:inline">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Center: Now Playing Metadata */}
            <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                className="h-11 w-11 shrink-0 rounded-md object-cover shadow-sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0f0f0f] dark:text-white">
                  {currentTrack.title}
                </p>
                <p className="truncate text-xs text-[#606060] dark:text-[#aaaaaa]">
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            {/* Right: Volume */}
            <div className="hidden items-center justify-end gap-2 sm:flex sm:w-1/3">
              <button
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#606060] transition hover:bg-black/10 hover:text-[#0f0f0f] dark:text-[#aaaaaa] dark:hover:bg-white/10 dark:hover:text-white"
              >
                {isMuted ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={handleVolume}
                aria-label="Volume"
                className="h-1 w-24 cursor-pointer accent-[#0f0f0f] dark:accent-white"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}