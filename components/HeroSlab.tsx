'use client';

import { CURRICULUM_MODULES } from '@/lib/curriculum';
import { getModuleCompletionPercent, type MasteryState } from '@/lib/mastery';
import { ArrowDownRight, ArrowUpRight, Check } from 'lucide-react';

interface HeroSlabProps {
  mastery: MasteryState;
  onJumpToModule: (slug: string) => void;
}

export default function HeroSlab({ mastery, onJumpToModule }: HeroSlabProps) {
  return (
    <section id="top" className="border-b border-[#0A0A0A] bg-[#D6D6D6]">
      {/* Top 12-Column Swiss Brutalist Architectural Slab */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left 8 Columns: Display Title & Spec */}
        <div className="flex flex-col justify-between border-b border-[#0A0A0A] bg-[#D6D6D6] p-6 sm:p-10 lg:col-span-8 lg:border-r lg:border-b-0 lg:p-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0A0A0A] pb-4">
            <div className="flex items-center gap-3">
              {/* 4-Blade Architectural Asterisk */}
              <svg
                viewBox="0 0 32 32"
                className="h-7 w-7 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M16 2V30M2 16H30M6.1 6.1L25.9 25.9M25.9 6.1L6.1 25.9"
                  stroke="#0A0A0A"
                  strokeWidth="3.2"
                  strokeLinecap="square"
                />
                <rect x="13" y="13" width="6" height="6" fill="#C81010" />
              </svg>
              <span className="font-mono-code text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A]">
                SPECIFICATION VOL. 01–08 // INTERACTIVE LAB
              </span>
            </div>
            <span className="bg-[#E2A418] px-2 py-1 font-mono-code text-[11px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A]">
              [KEY RULE] CONCRETE EDITION
            </span>
          </div>

          <div className="my-10">
            <h1 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-[-0.03em] text-[#0A0A0A] sm:text-6xl xl:text-7xl">
              <span className="relative inline-block">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-1 top-1 h-[82%] w-[46%] bg-[#C81010]/25"
                />
                <span className="relative">DATA</span>
              </span>{' '}
              STRUCTURES{' '}
              <br />
              &amp; ALGORITHMS
              <br />
              <span className="relative inline-block">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-1 h-[82%] w-[38%] bg-[#E2A418]/45"
                />
                <span className="relative">ENGINEERING</span>
              </span>{' '}
              MANUAL
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#0A0A0A] sm:text-lg">
              A complete 8-module C++ engineering reference pairing architectural diagram visualizers,
              line-by-line memory steppers, live C++17 compilation &amp; execution, and edge-case
              diagnostics across Linear ADTs, Trees, BSTs, Compression, Tries, Heaps, and Graphs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#module-01"
              className="btn-snap-red inline-flex items-center gap-2 px-5 py-3 font-mono-code text-xs font-bold uppercase tracking-[0.1em] whitespace-nowrap shrink-0"
            >
              <span>START MODULE 01</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#syllabus-matrix"
              className="btn-snap inline-flex items-center gap-2 px-5 py-3 font-mono-code text-xs font-bold uppercase tracking-[0.1em] whitespace-nowrap shrink-0"
            >
              <span>INSPECT [INDEX 01–08]</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Right 4 Columns: Procedural SVG Brutalist Concrete Blueprint */}
        <div className="flex flex-col justify-between bg-[#0A0A0A] p-6 text-[#FFFFFF] lg:col-span-4 lg:p-8">
          <div className="flex items-center justify-between border-b border-[#FFFFFF]/30 pb-3">
            <span className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D6D6D6]">
              STRUCTURAL TOPOLOGY // FIG 0.0
            </span>
            <span className="h-3 w-3 bg-[#C81010]" aria-hidden="true" />
          </div>

          {/* Zero-external-image Procedural Vector Concrete Slab Graphic */}
          <div className="my-6 border border-[#FFFFFF]/25 bg-[#0A0A0A] p-3">
            <svg
              viewBox="0 0 320 280"
              className="w-full h-auto"
              role="img"
              aria-label="Brutalist geometric schematic representing stacks, trees, heaps, and graphs"
            >
              {/* Concrete Slab Polygons */}
              <polygon
                points="20,24 148,24 128,128 20,128"
                fill="#D6D6D6"
                fillOpacity="0.14"
                stroke="#D6D6D6"
                strokeWidth="1.5"
              />
              <polygon
                points="172,32 300,32 300,136 152,136"
                fill="#C81010"
                fillOpacity="0.88"
              />
              {/* Binary Tree Overlay */}
              <line x1="230" y1="54" x2="196" y2="96" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="230" y1="54" x2="264" y2="96" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="196" y1="96" x2="178" y2="122" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="196" y1="96" x2="214" y2="122" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="223" y="47" width="14" height="14" fill="#FFFFFF" />
              <rect x="190" y="90" width="12" height="12" fill="#E2A418" />
              <rect x="258" y="90" width="12" height="12" fill="#FFFFFF" />
              <rect x="173" y="117" width="10" height="10" fill="#FFFFFF" />
              <rect x="209" y="117" width="10" height="10" fill="#FFFFFF" />

              {/* Circular Ring Buffer + Graph Links Lower Slab */}
              <rect
                x="20"
                y="152"
                width="280"
                height="104"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <circle
                cx="88"
                cy="204"
                r="34"
                fill="none"
                stroke="#D6D6D6"
                strokeWidth="1.5"
                strokeDasharray="12 6"
              />
              <rect x="81" y="163" width="14" height="14" fill="#E2A418" />
              <rect x="115" y="197" width="14" height="14" fill="#C81010" />

              {/* Bowtie Euler Graph right */}
              <line x1="184" y1="172" x2="276" y2="172" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="184" y1="172" x2="230" y2="204" stroke="#C81010" strokeWidth="2.2" />
              <line x1="276" y1="172" x2="230" y2="204" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="230" y1="204" x2="184" y2="236" stroke="#E2A418" strokeWidth="2.2" />
              <line x1="230" y1="204" x2="276" y2="236" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="184" y1="236" x2="276" y2="236" stroke="#FFFFFF" strokeWidth="1.5" />
              <rect x="224" y="198" width="12" height="12" fill="#E2A418" />
              <rect x="179" y="167" width="10" height="10" fill="#FFFFFF" />
              <rect x="271" y="167" width="10" height="10" fill="#FFFFFF" />
              <rect x="179" y="231" width="10" height="10" fill="#FFFFFF" />
              <rect x="271" y="231" width="10" height="10" fill="#FFFFFF" />
            </svg>
          </div>

          <div className="grid grid-cols-3 border-t border-l border-[#FFFFFF]/30 font-mono-code text-xs tabular-nums">
            <div className="border-r border-b border-[#FFFFFF]/30 p-3">
              <div className="text-[10px] text-[#D6D6D6]">MODULES</div>
              <div className="mt-1 text-lg font-bold">08</div>
            </div>
            <div className="border-r border-b border-[#FFFFFF]/30 p-3">
              <div className="text-[10px] text-[#D6D6D6]">STUDIOS</div>
              <div className="mt-1 text-lg font-bold">32</div>
            </div>
            <div className="border-r border-b border-[#FFFFFF]/30 p-3">
              <div className="text-[10px] text-[#D6D6D6]">RADII</div>
              <div className="mt-1 text-lg font-bold text-[#E2A418]">0px</div>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Dynamic Syllabus Matrix [INDEX 01-08] */}
      <div id="syllabus-matrix" className="scroll-mt-16 border-t border-[#0A0A0A] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-4 py-3 text-[#FFFFFF] lg:px-8">
            <span className="font-mono-code text-xs font-bold uppercase tracking-[0.14em]">
              [INDEX 01–08] // DYNAMIC SYLLABUS MATRIX
            </span>
            <span className="font-mono-code text-[11px] uppercase text-[#D6D6D6]">
              HOVER ROW TO ILLUMINATE // CLICK TO JUMP
            </span>
          </div>

          <div className="divide-y divide-[#0A0A0A]">
            {CURRICULUM_MODULES.map((mod) => {
              const record = mastery[mod.id];
              const pct = getModuleCompletionPercent(record, mod.challenges.length);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onJumpToModule(mod.slug)}
                  className="group grid w-full grid-cols-12 items-center px-4 py-3.5 text-left transition-colors duration-100 hover:bg-[#C81010] hover:text-[#FFFFFF] lg:px-8 cursor-pointer"
                >
                  <div className="col-span-3 flex items-center gap-3 sm:col-span-2">
                    <span className="bg-[#E2A418] px-2 py-1 font-mono-code text-xs font-bold text-[#0A0A0A] tabular-nums">
                      {mod.id}
                    </span>
                    <span className="hidden font-mono-code text-[11px] uppercase opacity-75 md:inline">
                      {mod.codeName.split(' // ')[0]}
                    </span>
                  </div>
                  <div className="col-span-7 sm:col-span-7 lg:col-span-6">
                    <div className="font-display text-sm font-bold sm:text-base">
                      {mod.title}
                    </div>
                    <div className="hidden truncate text-xs opacity-75 sm:block">
                      {mod.subtitle}
                    </div>
                  </div>
                  <div className="col-span-2 hidden justify-end font-mono-code text-xs tabular-nums lg:flex">
                    <span>
                      {record?.challengesSolved.length ?? 0}/{mod.challenges.length} PUZZLES
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-3 lg:col-span-2">
                    <span className="inline-flex items-center gap-1 border border-current px-2 py-0.5 font-mono-code text-xs font-bold tabular-nums">
                      {pct === 100 && <Check className="h-3 w-3" />}
                      {pct}%
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
