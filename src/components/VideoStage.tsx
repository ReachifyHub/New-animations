import React from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2 } from 'lucide-react';
import {
  ShotEntry,
  TOTAL_DURATION_SEC,
  formatTimecode,
  getProgressPercent,
} from '../utils/shots';

interface VideoStageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  videoSrc: string;
  posterSrc: string;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isMuted: boolean;
  activeShot: ShotEntry;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSeek: (time: number) => void;
  onToggleMute: () => void;
  onTimeUpdate: (time: number) => void;
  onLoadedMetadata: (duration: number) => void;
  onPlayStateChange: (playing: boolean) => void;
}

export function VideoStage({
  videoRef,
  videoSrc,
  posterSrc,
  currentTime,
  duration,
  isPlaying,
  isMuted,
  activeShot,
  onTogglePlay,
  onRestart,
  onSeek,
  onToggleMute,
  onTimeUpdate,
  onLoadedMetadata,
  onPlayStateChange,
}: VideoStageProps) {
  const effectiveDuration = duration > 0 ? duration : TOTAL_DURATION_SEC;
  const progress = getProgressPercent(currentTime, effectiveDuration);

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <section
      aria-label="Screening Stage"
      className="flex flex-col rounded-xl border border-[#2c2734] bg-[#141319] p-4 shadow-2xl"
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#25212c] pb-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d8ae5e]">
            Shot {String(activeShot.index).padStart(2, '0')} / 18
          </p>
          <h2
            data-testid="active-shot-title"
            className="truncate text-base font-semibold text-[#f3ecde]"
          >
            {activeShot.title}
          </h2>
        </div>
        <span className="shrink-0 rounded-md border border-[#3a3140] bg-[#1b1822] px-2.5 py-1 font-mono text-xs text-[#d6ccb8]">
          {formatTimecode(currentTime)} / {formatTimecode(effectiveDuration)}
        </span>
      </div>

      <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-lg border border-[#322b3a] bg-[#08070a] shadow-inner">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          playsInline
          muted={isMuted}
          preload="metadata"
          onClick={onTogglePlay}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              onLoadedMetadata(e.currentTarget.duration);
            }
          }}
          onPlay={() => onPlayStateChange(true)}
          onPause={() => onPlayStateChange(false)}
          onEnded={() => onPlayStateChange(false)}
          className="h-full w-full cursor-pointer object-cover"
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label="Play video"
            className="absolute inset-0 flex items-center justify-center bg-black/25 transition hover:bg-black/15"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d8ae5e]/70 bg-[#141319]/90 text-[#f3ecde] shadow-lg">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <input
            type="range"
            aria-label="Seek timeline"
            min={0}
            max={effectiveDuration}
            step={0.033}
            value={Math.min(currentTime, effectiveDuration)}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#d8ae5e]"
          />
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#24202b]">
            <div
              className="h-full bg-gradient-to-r from-[#9e1f26] to-[#d8ae5e] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              data-testid="play-pause-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8ae5e]/50 bg-[#9e1f26] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#faf5ea] transition hover:bg-[#b5272f]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart from beginning"
              className="inline-flex items-center gap-1 rounded-lg border border-[#342e3d] bg-[#1c1923] px-2.5 py-2 text-xs font-medium text-[#d6ccb8] transition hover:border-[#d8ae5e]/50 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex items-center gap-1 rounded-lg border border-[#342e3d] bg-[#1c1923] px-2.5 py-2 text-xs font-medium text-[#d6ccb8] transition hover:border-[#d8ae5e]/50 hover:text-white"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isMuted ? 'Muted' : 'Sound'}
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Fullscreen video"
              className="inline-flex items-center justify-center rounded-lg border border-[#342e3d] bg-[#1c1923] p-2 text-[#d6ccb8] transition hover:border-[#d8ae5e]/50 hover:text-white"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-[#27222f] bg-[#100f15] p-3">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#9c9282]">
            Active Narration &bull; {activeShot.camera}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#ede5d5]">
            &ldquo;{activeShot.narration}&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}
