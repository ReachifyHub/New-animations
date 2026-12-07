import React from 'react';
import { Search, X, Camera, Volume2 } from 'lucide-react';
import {
  ACT_LABELS,
  ActId,
  ShotEntry,
  formatTimecode,
  frameToSeconds,
} from '../utils/shots';

interface ShotTimelineProps {
  shots: ShotEntry[];
  activeShotId: string;
  selectedAct: ActId;
  searchQuery: string;
  onSelectAct: (act: ActId) => void;
  onSearchChange: (q: string) => void;
  onSelectShot: (shot: ShotEntry) => void;
  onResetFilters: () => void;
}

const ACT_TABS: ActId[] = ['all', 'hook', 'trial', 'twist'];

export function ShotTimeline({
  shots,
  activeShotId,
  selectedAct,
  searchQuery,
  onSelectAct,
  onSearchChange,
  onSelectShot,
  onResetFilters,
}: ShotTimelineProps) {
  return (
    <section
      aria-label="Synchronized Shot Timeline"
      className="flex flex-col rounded-xl border border-[#2c2734] bg-[#141319] p-4 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25212c] pb-3.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d8ae5e]">
            Chronicle Cue Sheet
          </p>
          <h2 className="text-lg font-semibold text-[#f3ecde]">
            18-Shot Synchronized Cut
          </h2>
        </div>
        <span
          data-testid="filtered-shot-count"
          className="rounded-md border border-[#342e3d] bg-[#1b1822] px-2.5 py-1 font-mono text-xs text-[#d6ccb8]"
        >
          {shots.length} {shots.length === 1 ? 'shot' : 'shots'}
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter shots by act">
          {ACT_TABS.map((act) => {
            const active = selectedAct === act;
            return (
              <button
                key={act}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`act-tab-${act}`}
                onClick={() => onSelectAct(act)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-[#d8ae5e] bg-[#9e1f26]/90 text-[#faf5ea]'
                    : 'border-[#2f2a38] bg-[#1a1721] text-[#bdb3a2] hover:border-[#4b4358] hover:text-[#f3ecde]'
                }`}
              >
                {ACT_LABELS[act]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8f8577]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search narration, camera, SFX..."
            aria-label="Search shots"
            data-testid="shot-search-input"
            className="w-full rounded-lg border border-[#302b3a] bg-[#0f0e14] py-1.5 pl-8 pr-8 text-xs text-[#f3ecde] placeholder-[#7f7568] focus:border-[#d8ae5e] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9c9282] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 max-h-[68vh] space-y-2.5 overflow-y-auto pr-1">
        {shots.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#342e3d] bg-[#100f15] px-4 py-10 text-center">
            <p className="text-sm font-medium text-[#d6ccb8]">
              No shots match your current filter.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              data-testid="reset-filters-btn"
              className="mt-3 rounded-lg border border-[#d8ae5e]/60 bg-[#1c1923] px-3.5 py-1.5 text-xs font-semibold text-[#f3ecde] transition hover:bg-[#272331]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          shots.map((shot) => {
            const isActive = shot.id === activeShotId;
            const startSec = frameToSeconds(shot.startFrame);
            const endSec = frameToSeconds(shot.endFrame + 1);
            return (
              <button
                key={shot.id}
                type="button"
                data-testid={`shot-card-${shot.index}`}
                onClick={() => onSelectShot(shot)}
                className={`w-full rounded-lg border p-3.5 text-left transition ${
                  isActive
                    ? 'border-[#d8ae5e] bg-[#211b24] shadow-[0_0_0_1px_rgba(216,174,94,0.3)]'
                    : 'border-[#27222f] bg-[#100f15] hover:border-[#443c50] hover:bg-[#17151e]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-6 min-w-[28px] items-center justify-center rounded px-1.5 font-mono text-xs font-semibold ${
                        isActive
                          ? 'bg-[#9e1f26] text-white'
                          : 'bg-[#1e1b26] text-[#d8ae5e]'
                      }`}
                    >
                      {String(shot.index).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[#f3ecde]">
                      {shot.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded border border-[#322b3b] bg-[#181620] px-2 py-0.5 text-[11px] text-[#c7bca8]">
                      {shot.light}
                    </span>
                    <span className="font-mono text-xs text-[#9e9484]">
                      {formatTimecode(startSec)} &ndash; {formatTimecode(endSec)}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#dcd2c0]">
                  &ldquo;{shot.narration}&rdquo;
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#9b9081]">
                  <span className="inline-flex items-center gap-1">
                    <Camera className="h-3 w-3 text-[#d8ae5e]" />
                    {shot.camera}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="h-3 w-3 text-[#c8666b]" />
                    {shot.sfxCue}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
