import React, { useMemo, useRef, useState } from 'react';
import { Download, Film, Grid3X3 } from 'lucide-react';
import {
  ActId,
  SHOTS,
  ShotEntry,
  TOTAL_DURATION_SEC,
  filterShots,
  findShotAtTime,
  frameToSeconds,
} from './utils/shots';
import { VideoStage } from './components/VideoStage';
import { ShotTimeline } from './components/ShotTimeline';
import { ContactSheetView } from './components/ContactSheetView';

type ViewMode = 'screening' | 'contact';

const VIDEO_SRC = '/video/The-Cadaver-Synod.mp4';
const POSTER_SRC = '/video/poster.jpg';
const SHEET_SRC = '/video/qa_sheet.jpg';

export default function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('screening');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(TOTAL_DURATION_SEC);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedAct, setSelectedAct] = useState<ActId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeShot = useMemo(() => findShotAtTime(currentTime), [currentTime]);
  const filteredShots = useMemo(
    () => filterShots(SHOTS, selectedAct, searchQuery),
    [selectedAct, searchQuery],
  );

  const seekToTime = (seconds: number, autoPlay: boolean) => {
    const clamped = Math.max(0, Math.min(seconds, duration || TOTAL_DURATION_SEC));
    setCurrentTime(clamped);
    const el = videoRef.current;
    if (el) {
      el.currentTime = clamped;
      if (autoPlay) {
        el.play().catch(() => {});
      }
    }
  };

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleRestart = () => {
    seekToTime(0, true);
  };

  const handleSelectShot = (shot: ShotEntry) => {
    const targetTime = frameToSeconds(shot.startFrame);
    if (viewMode !== 'screening') {
      setViewMode('screening');
      setCurrentTime(targetTime);
      requestAnimationFrame(() => {
        seekToTime(targetTime, true);
      });
      return;
    }
    seekToTime(targetTime, true);
  };

  return (
    <div className="min-h-screen bg-[#0d0c10] text-[#ede5d5]">
      <header className="border-b border-[#24202b] bg-[#111016]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d8ae5e]">
              Rome &bull; 897 AD &bull; 1080&times;1920 Vertical Short
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[#faf5ea] sm:text-2xl">
              The Cadaver Synod
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="View mode" className="flex rounded-lg border border-[#2f2a38] bg-[#181620] p-1">
              <button
                type="button"
                data-testid="view-screening-btn"
                onClick={() => setViewMode('screening')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'screening'
                    ? 'bg-[#9e1f26] text-white'
                    : 'text-[#c2b8a7] hover:text-white'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                Screening Room
              </button>
              <button
                type="button"
                data-testid="view-contact-btn"
                onClick={() => setViewMode('contact')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'contact'
                    ? 'bg-[#9e1f26] text-white'
                    : 'text-[#c2b8a7] hover:text-white'
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                Contact Sheet
              </button>
            </nav>

            <a
              href={VIDEO_SRC}
              download="The-Cadaver-Synod.mp4"
              data-testid="download-mp4-link"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8ae5e]/60 bg-[#1b1822] px-3.5 py-2 text-xs font-semibold text-[#f3ecde] transition hover:border-[#d8ae5e] hover:bg-[#25202e]"
            >
              <Download className="h-3.5 w-3.5 text-[#d8ae5e]" />
              Download MP4
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {viewMode === 'screening' ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(320px,410px)_1fr]">
            <VideoStage
              videoRef={videoRef}
              videoSrc={VIDEO_SRC}
              posterSrc={POSTER_SRC}
              currentTime={currentTime}
              duration={duration}
              isPlaying={isPlaying}
              isMuted={isMuted}
              activeShot={activeShot}
              onTogglePlay={handleTogglePlay}
              onRestart={handleRestart}
              onSeek={(t) => seekToTime(t, false)}
              onToggleMute={() => setIsMuted((m) => !m)}
              onTimeUpdate={setCurrentTime}
              onLoadedMetadata={setDuration}
              onPlayStateChange={setIsPlaying}
            />

            <ShotTimeline
              shots={filteredShots}
              activeShotId={activeShot.id}
              selectedAct={selectedAct}
              searchQuery={searchQuery}
              onSelectAct={setSelectedAct}
              onSearchChange={setSearchQuery}
              onSelectShot={handleSelectShot}
              onResetFilters={() => {
                setSelectedAct('all');
                setSearchQuery('');
              }}
            />
          </div>
        ) : (
          <ContactSheetView sheetSrc={SHEET_SRC} onJumpToShot={handleSelectShot} />
        )}
      </main>
    </div>
  );
}
