'use client';

import type { ModuleMetadata } from '@/lib/dsa/types';
import { getModuleCompletionPercent, type ModuleMasteryRecord } from '@/lib/mastery';
import TokenCalloutBar from './TokenCalloutBar';
import CodePlayground from './CodePlayground';
import DebugChallenge from './DebugChallenge';
import Module01LinearStudio from './visualizers/Module01LinearStudio';
import Module02TreesStudio from './visualizers/Module02TreesStudio';
import Module03BstStudio from './visualizers/Module03BstStudio';
import Module04CompressionStudio from './visualizers/Module04CompressionStudio';
import Module05TrieStudio from './visualizers/Module05TrieStudio';
import Module06HeapStudio from './visualizers/Module06HeapStudio';
import Module07GraphModelStudio from './visualizers/Module07GraphModelStudio';
import Module08TraversalStudio from './visualizers/Module08TraversalStudio';

interface ModuleSectionProps {
  mod: ModuleMetadata;
  index: number;
  masteryRecord: ModuleMasteryRecord;
  onPassPlayground: (moduleId: string) => void;
  onSolveChallenge: (moduleId: string, challengeId: string) => void;
}

function renderInteractiveStudio(moduleId: string) {
  switch (moduleId) {
    case '01':
      return <Module01LinearStudio />;
    case '02':
      return <Module02TreesStudio />;
    case '03':
      return <Module03BstStudio />;
    case '04':
      return <Module04CompressionStudio />;
    case '05':
      return <Module05TrieStudio />;
    case '06':
      return <Module06HeapStudio />;
    case '07':
      return <Module07GraphModelStudio />;
    case '08':
      return <Module08TraversalStudio />;
    default:
      return null;
  }
}

export default function ModuleSection({
  mod,
  index,
  masteryRecord,
  onPassPlayground,
  onSolveChallenge,
}: ModuleSectionProps) {
  const completionPct = getModuleCompletionPercent(
    masteryRecord,
    mod.challenges.length
  );

  // Alternate architectural slab transitions between #0A0A0A, #C81010, and #D6D6D6
  const slabBg =
    index % 3 === 0
      ? 'bg-[#0A0A0A] text-[#FFFFFF]'
      : index % 3 === 1
      ? 'bg-[#C81010] text-[#FFFFFF]'
      : 'bg-[#D6D6D6] text-[#0A0A0A]';

  return (
    <section
      id={mod.slug}
      data-module-id={mod.id}
      className="scroll-mt-16 border-b border-[#0A0A0A] bg-[#D6D6D6]"
    >
      {/* Scroll-Scrubbed Architectural Slab Divider */}
      <div
        data-slab-transition
        className={`border-b border-[#0A0A0A] px-4 py-4 lg:px-8 ${slabBg}`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="bg-[#E2A418] px-2 py-1 font-mono-code text-xs font-bold text-[#0A0A0A] tabular-nums">
              MODULE {mod.id}
            </span>
            <span className="font-mono-code text-xs font-bold uppercase tracking-[0.12em]">
              {mod.codeName}
            </span>
          </div>
          <span className="border border-current px-2 py-0.5 font-mono-code text-xs font-bold tabular-nums">
            MASTERY: {completionPct}%
          </span>
        </div>
      </div>

      {/* 12-Column Swiss Editorial Content */}
      <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
        {/* Asymmetric Lesson Header + Key Rules */}
        <div className="mb-8 grid grid-cols-1 border border-[#0A0A0A] bg-[#FFFFFF] lg:grid-cols-12">
          <div className="border-b border-[#0A0A0A] p-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-8">
            <h2 className="relative inline-block font-display text-2xl font-black uppercase tracking-[-0.02em] text-[#0A0A0A] sm:text-4xl">
              <span
                aria-hidden="true"
                className="lesson-cursor-block pointer-events-none absolute left-0 top-1 h-[84%] w-[48%] bg-[#E2A418]/35"
              />
              <span className="relative">{mod.title}</span>
            </h2>
            <p className="mt-2 font-mono-code text-xs font-semibold uppercase tracking-[0.06em] text-[#C81010]">
              {mod.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#0A0A0A] sm:text-base">
              {mod.summary}
            </p>

            {/* Complexity Matrix Table */}
            <div className="mt-6 overflow-x-auto border border-[#0A0A0A]">
              <table className="w-full border-collapse text-left font-mono-code text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]">
                    <th className="p-2">OPERATION</th>
                    <th className="p-2">TIME</th>
                    <th className="p-2">SPACE</th>
                    <th className="p-2">ENGINEERING NOTE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0A0A0A]">
                  {mod.complexityRows.map((row) => (
                    <tr key={row.operation}>
                      <td className="p-2 font-bold">{row.operation}</td>
                      <td className="p-2 font-bold text-[#C81010]">{row.time}</td>
                      <td className="p-2">{row.space}</td>
                      <td className="p-2 font-sans text-[#0A0A0A]/80">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-[#D6D6D6]/40 p-6 lg:col-span-5">
            <div className="space-y-3">
              <div className="font-mono-code text-xs font-bold uppercase tracking-[0.1em] text-[#0A0A0A]">
                CORE ARCHITECTURAL INVARIANTS
              </div>
              {mod.keyRules.map((kr, idx) => (
                <div
                  key={idx}
                  className="border border-[#0A0A0A] bg-[#FFFFFF] p-3 text-xs leading-relaxed text-[#0A0A0A]"
                >
                  <span className="mr-2 inline-block bg-[#E2A418] px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#0A0A0A]">
                    {kr.tag}
                  </span>
                  <span>{kr.rule}</span>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <TokenCalloutBar callouts={mod.tokenCallouts} />
            </div>
          </div>
        </div>

        {/* 4-Part Interactive Studio */}
        <div className="space-y-4">
          {/* Parts 1 & 2: Structural Visualizer + Line-by-Line Execution Stepper */}
          {renderInteractiveStudio(mod.id)}

          {/* Parts 3 & 4: Live In-Browser Code Playground + Debug / Predict Output Challenges */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col lg:col-span-7">
              <CodePlayground
                moduleId={mod.id}
                config={mod.playground}
                passed={masteryRecord.playgroundPassed}
                onPass={() => onPassPlayground(mod.id)}
              />
            </div>
            <div className="lg:col-span-5">
              <DebugChallenge
                challenges={mod.challenges}
                solvedIds={masteryRecord.challengesSolved}
                onSolve={(cid) => onSolveChallenge(mod.id, cid)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
