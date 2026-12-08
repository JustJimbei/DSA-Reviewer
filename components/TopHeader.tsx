'use client';

import { useState } from 'react';
import { CURRICULUM_MODULES } from '@/lib/curriculum';
import { getModuleCompletionPercent, type MasteryState } from '@/lib/mastery';
import { ArrowUpRight, CheckSquare, Menu, X } from 'lucide-react';

const EMBLEM_STAGES = [
  { label: '01–02 // AXIOM', color: '#C81010' },
  { label: '03 // BRANCH', color: '#E2A418' },
  { label: '04–05 // CODEC', color: '#C81010' },
  { label: '06–07 // STRUCTURE', color: '#E2A418' },
  { label: '08 // TRAVERSAL', color: '#C81010' },
];

interface TopHeaderProps {
  mastery: MasteryState;
  activeModuleId: string;
  emblemStage: number;
  onJumpToModule: (slug: string) => void;
}

export default function TopHeader({
  mastery,
  activeModuleId,
  emblemStage,
  onJumpToModule,
}: TopHeaderProps) {
  const [matrixOpen, setMatrixOpen] = useState(false);

  const completedCount = CURRICULUM_MODULES.filter(
    (m) => getModuleCompletionPercent(mastery[m.id], m.challenges.length) === 100
  ).length;

  const currentEmblem = EMBLEM_STAGES[emblemStage] ?? EMBLEM_STAGES[0];

  const handleSelect = (slug: string) => {
    setMatrixOpen(false);
    onJumpToModule(slug);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#0A0A0A] bg-[#FFFFFF]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 lg:px-8">
        {/* Zone 1: Brand Wordmark + Live Morph Emblem */}
        <a
          href="#top"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-[#0A0A0A] focus:outline-none"
          data-testid="scroll-emblem-widget"
        >
          <span
            id="scroll-emblem-rotator"
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]"
          >
            <svg viewBox="0 0 32 32" className="h-5 w-5">
              {emblemStage === 0 && (
                <path
                  d="M16 3V29M3 16H29M6.8 6.8L25.2 25.2M25.2 6.8L6.8 25.2"
                  stroke={currentEmblem.color}
                  strokeWidth="3"
                  strokeLinecap="square"
                />
              )}
              {emblemStage === 1 && (
                <path
                  d="M12 5H9V13L6 16L9 19V27H12M20 5H23V13L26 16L23 19V27H20"
                  fill="none"
                  stroke={currentEmblem.color}
                  strokeWidth="2.8"
                  strokeLinecap="square"
                />
              )}
              {emblemStage === 2 && (
                <polygon
                  points="16,3 29,16 16,29 3,16"
                  fill="none"
                  stroke={currentEmblem.color}
                  strokeWidth="3"
                />
              )}
              {emblemStage === 3 && (
                <polygon
                  points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
                  fill="none"
                  stroke={currentEmblem.color}
                  strokeWidth="3"
                />
              )}
              {emblemStage === 4 && (
                <rect x="6" y="6" width="20" height="20" fill={currentEmblem.color} />
              )}
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm font-black uppercase tracking-[0.08em]">
              DSA MANUAL
            </span>
            <span className="hidden font-mono-code text-[9px] font-semibold uppercase tracking-[0.08em] text-[#0A0A0A]/70 sm:inline">
              {currentEmblem.label}
            </span>
          </span>
        </a>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary manual navigation"
          className="hidden items-center gap-6 md:flex"
        >
          <a
            href="#syllabus-matrix"
            className="whitespace-nowrap shrink-0 font-mono-code text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] hover:text-[#C81010]"
          >
            SYLLABUS
          </a>
          <a
            href="#module-01"
            className="whitespace-nowrap shrink-0 font-mono-code text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] hover:text-[#C81010]"
          >
            LINEAR & TREES
          </a>
          <a
            href="#module-05"
            className="whitespace-nowrap shrink-0 font-mono-code text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] hover:text-[#C81010]"
          >
            TRIES & HEAPS
          </a>
          <a
            href="#module-07"
            className="whitespace-nowrap shrink-0 font-mono-code text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] hover:text-[#C81010]"
          >
            GRAPHS
          </a>
        </nav>

        {/* Zone 3: Dynamic Syllabus Matrix CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden font-mono-code text-xs font-semibold text-[#0A0A0A] sm:inline tabular-nums">
            ACTIVE:{' '}
            <span className="bg-[#E2A418] px-1.5 py-0.5 text-[#0A0A0A]">
              {activeModuleId}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setMatrixOpen((v) => !v)}
            aria-expanded={matrixOpen}
            aria-controls="header-syllabus-drawer"
            className="btn-snap inline-flex h-10 items-center gap-2 px-3 font-mono-code text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {matrixOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            <span>[INDEX 01–08]</span>
            <span className="bg-[#0A0A0A] px-1.5 py-0.5 text-[#FFFFFF] tabular-nums">
              {completedCount}/8
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Dynamic Syllabus Matrix Overlay */}
      {matrixOpen && (
        <div
          id="header-syllabus-drawer"
          className="border-t border-[#0A0A0A] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-8">
            <div className="mb-3 flex items-center justify-between border-b border-[#0A0A0A] pb-2">
              <span className="font-mono-code text-xs font-bold uppercase tracking-[0.12em]">
                DYNAMIC SYLLABUS MATRIX // SELECT MODULE
              </span>
              <span className="font-mono-code text-xs uppercase text-[#0A0A0A] tabular-nums">
                LOCAL MASTERY SYNCED ({completedCount}/8 COMPLETE)
              </span>
            </div>
            <div className="grid grid-cols-1 border-t border-l border-[#0A0A0A] sm:grid-cols-2 lg:grid-cols-4">
              {CURRICULUM_MODULES.map((mod) => {
                const pct = getModuleCompletionPercent(
                  mastery[mod.id],
                  mod.challenges.length
                );
                const isActive = activeModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleSelect(mod.slug)}
                    className={`group flex flex-col justify-between border-r border-b border-[#0A0A0A] p-3 text-left transition-colors duration-100 cursor-pointer ${
                      isActive
                        ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#C81010] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-[#E2A418] px-1.5 py-0.5 font-mono-code text-[11px] font-bold text-[#0A0A0A] tabular-nums">
                        MOD {mod.id}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-code text-[11px] tabular-nums">
                        {pct === 100 && <CheckSquare className="h-3 w-3 text-[#E2A418]" />}
                        {pct}%
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm font-bold leading-snug">
                      {mod.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
