'use client';

import { useState } from 'react';
import type { ChallengePuzzle } from '@/lib/dsa/types';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

interface DebugChallengeProps {
  challenges: ChallengePuzzle[];
  solvedIds: string[];
  onSolve: (challengeId: string) => void;
}

export default function DebugChallenge({
  challenges,
  solvedIds,
  onSolve,
}: DebugChallengeProps) {
  const [selectedByPuzzle, setSelectedByPuzzle] = useState<Record<string, string>>({});

  const handleChoose = (puzzle: ChallengePuzzle, optionId: string) => {
    setSelectedByPuzzle((prev) => ({ ...prev, [puzzle.id]: optionId }));
    if (optionId === puzzle.correctId) {
      onSolve(puzzle.id);
    }
  };

  return (
    <div className="flex h-full flex-col border border-[#0A0A0A] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
          04 // DEBUG / PREDICT OUTPUT CHALLENGES
        </span>
        <span className="font-mono-code text-[11px] tabular-nums text-[#E2A418]">
          {solvedIds.length}/{challenges.length} SOLVED
        </span>
      </div>

      <div className="divide-y divide-[#0A0A0A]">
        {challenges.map((puzzle, pIdx) => {
          const picked = selectedByPuzzle[puzzle.id];
          const isSolved = solvedIds.includes(puzzle.id);
          const isCorrect = picked === puzzle.correctId || isSolved;
          const feedback = picked ? puzzle.lineFeedback[picked] : null;

          return (
            <div key={puzzle.id} className="p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono-code text-xs font-bold uppercase text-[#0A0A0A]">
                  PUZZLE 0{pIdx + 1} {'//'} {puzzle.title}
                </span>
                {isSolved && (
                  <span className="inline-flex items-center gap-1 bg-[#E2A418] px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#0A0A0A]">
                    <CheckCircle2 className="h-3 w-3" />
                    MASTERED
                  </span>
                )}
              </div>

              <p className="mb-3 text-xs leading-relaxed text-[#0A0A0A]">{puzzle.prompt}</p>

              {/* Snippet with Highlighted Edge-Case Line */}
              <div className="mb-3 border border-[#0A0A0A] bg-[#0A0A0A] py-2 font-mono-code text-xs text-[#FFFFFF] overflow-x-auto">
                {puzzle.codeLines.map((line, lIdx) => {
                  const isHi = puzzle.highlightLine === lIdx + 1;
                  return (
                    <div
                      key={lIdx}
                      className={`px-3 py-0.5 ${
                        isHi ? 'bg-[#C81010] text-[#FFFFFF] font-semibold' : ''
                      }`}
                    >
                      <pre className="whitespace-pre font-mono-code text-xs">{line}</pre>
                    </div>
                  );
                })}
              </div>

              {/* Answer Options */}
              <div className="space-y-2">
                {puzzle.options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const optCorrect = isPicked && opt.id === puzzle.correctId;
                  const optWrong = isPicked && opt.id !== puzzle.correctId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChoose(puzzle, opt.id)}
                      className={`flex w-full items-start gap-2.5 border border-[#0A0A0A] px-3 py-2 text-left text-xs transition-colors duration-100 cursor-pointer ${
                        optCorrect
                          ? 'bg-[#E2A418] font-semibold text-[#0A0A0A]'
                          : optWrong
                          ? 'bg-[#C81010] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
                      }`}
                    >
                      <span className="font-mono-code font-bold uppercase shrink-0">
                        [{opt.id.toUpperCase()}]
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`mt-3 flex items-start gap-2 border border-[#0A0A0A] p-2.5 text-xs ${
                    isCorrect
                      ? 'bg-[#D6D6D6]/60 text-[#0A0A0A]'
                      : 'bg-[#C81010]/10 text-[#0A0A0A]'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A0A0A]" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C81010]" />
                  )}
                  <span>{feedback}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
