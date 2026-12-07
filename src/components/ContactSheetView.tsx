import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ACT_LABELS, ActId, SHOTS, ShotEntry, formatTimecode, frameToSeconds } from '../utils/shots';

interface ContactSheetViewProps {
  sheetSrc: string;
  onJumpToShot: (shot: ShotEntry) => void;
}

const ACTS: Exclude<ActId, 'all'>[] = ['hook', 'trial', 'twist'];

export function ContactSheetView({ sheetSrc, onJumpToShot }: ContactSheetViewProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#2c2734] bg-[#141319] p-4 shadow-2xl sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#25212c] pb-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d8ae5e]">
              Full Cut Frame Strip
            </p>
            <h2 className="text-lg font-semibold text-[#f3ecde]">
              57.3s Chronological Contact Sheet
            </h2>
          </div>
          <span className="rounded-md border border-[#342e3d] bg-[#1b1822] px-2.5 py-1 font-mono text-xs text-[#d6ccb8]">
            1080 &times; 1920 &bull; 30 fps &bull; 1,719 frames
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#2c2635] bg-[#0a090d]">
          <img
            src={sheetSrc}
            alt="Chronological contact sheet of all 18 shots from The Cadaver Synod"
            data-testid="contact-sheet-image"
            className="h-auto w-full object-contain"
          />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {ACTS.map((act) => {
          const actShots = SHOTS.filter((s) => s.act === act);
          return (
            <div
              key={act}
              className="rounded-xl border border-[#2c2734] bg-[#141319] p-4 shadow-lg"
            >
              <h3 className="border-b border-[#25212c] pb-2 text-sm font-semibold text-[#d8ae5e]">
                {ACT_LABELS[act]}
              </h3>
              <ul className="mt-3 space-y-2">
                {actShots.map((shot) => (
                  <li key={shot.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToShot(shot)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#26212e] bg-[#100f15] px-3 py-2 text-left text-xs transition hover:border-[#d8ae5e]/60 hover:bg-[#191722]"
                    >
                      <span className="truncate font-medium text-[#ede5d5]">
                        <span className="mr-1.5 font-mono text-[#d8ae5e]">
                          {String(shot.index).padStart(2, '0')}
                        </span>
                        {shot.title}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#9e9484]">
                        {formatTimecode(frameToSeconds(shot.startFrame))}
                        <ArrowUpRight className="h-3 w-3 text-[#d8ae5e]" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
