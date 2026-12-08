'use client';

import { useEffect } from 'react';
import type { ExecutionStep } from '@/lib/dsa/types';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface ExecutionStepperProps<T> {
  title: string;
  codeLines: string[];
  steps: ExecutionStep<T>[];
  stepIndex: number;
  onStepChange: (nextIndex: number) => void;
  isAutoRunning: boolean;
  onToggleAutoRun: () => void;
}

export default function ExecutionStepper<T>({
  title,
  codeLines,
  steps,
  stepIndex,
  onStepChange,
  isAutoRunning,
  onToggleAutoRun,
}: ExecutionStepperProps<T>) {
  const safeIdx = Math.max(0, Math.min(stepIndex, Math.max(0, steps.length - 1)));
  const currentStep = steps[safeIdx];

  useEffect(() => {
    if (!isAutoRunning) return;
    if (safeIdx >= steps.length - 1) {
      onToggleAutoRun();
      return;
    }
    const timer = window.setTimeout(() => {
      onStepChange(safeIdx + 1);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isAutoRunning, safeIdx, steps.length, onStepChange, onToggleAutoRun]);

  return (
    <div className="flex h-full flex-col border border-[#0A0A0A] bg-[#FFFFFF]">
      {/* Stepper Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
          02 // STEPPER: {title}
        </span>
        <span className="font-mono-code text-[11px] tabular-nums text-[#E2A418]">
          STEP {steps.length > 0 ? safeIdx + 1 : 0}/{steps.length}
        </span>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6] p-2.5">
        <button
          type="button"
          onClick={() => onStepChange(Math.max(0, safeIdx - 1))}
          disabled={safeIdx <= 0}
          className="btn-snap inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
        >
          <SkipBack className="h-3.5 w-3.5" />
          [ STEP BACK ]
        </button>

        <button
          type="button"
          onClick={() => onStepChange(Math.min(steps.length - 1, safeIdx + 1))}
          disabled={safeIdx >= steps.length - 1}
          className="btn-snap inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
        >
          [ STEP FORWARD ]
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleAutoRun}
          className={`inline-flex items-center gap-1.5 border border-[#0A0A0A] px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
            isAutoRunning
              ? 'bg-[#C81010] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
          }`}
        >
          {isAutoRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isAutoRunning ? '[ PAUSE ]' : '[ AUTO-RUN ]'}
        </button>

        <button
          type="button"
          onClick={() => onStepChange(0)}
          aria-label="Reset stepper to line 1"
          className="btn-snap ml-auto inline-flex items-center gap-1 px-2 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          [0]
        </button>
      </div>

      {/* Line-by-Line Code View */}
      <div className="border-b border-[#0A0A0A] bg-[#0A0A0A] py-2 font-mono-code text-xs text-[#FFFFFF] overflow-x-auto">
        {codeLines.map((lineText, idx) => {
          const lineNum = idx + 1;
          const isCurrentLine = currentStep?.line === lineNum;
          return (
            <div
              key={lineNum}
              className={`flex items-baseline px-3 py-1 transition-colors duration-75 ${
                isCurrentLine ? 'bg-[#C81010] text-[#FFFFFF] font-semibold' : 'text-[#D6D6D6]'
              }`}
            >
              <span className="w-7 shrink-0 select-none text-[11px] opacity-70 tabular-nums">
                {String(lineNum).padStart(2, '0')}
              </span>
              <pre className="whitespace-pre font-mono-code text-xs">{lineText}</pre>
            </div>
          );
        })}
      </div>

      {/* State & Memory Inspector */}
      <div className="flex flex-1 flex-col justify-between bg-[#FFFFFF] p-3">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.08em] text-[#0A0A0A]">
              STATE &amp; MEMORY INSPECTOR
            </span>
            {currentStep?.output && (
              <span className="bg-[#0A0A0A] px-2 py-0.5 font-mono-code text-[10px] font-bold text-[#FFFFFF]">
                OUT: {currentStep.output}
              </span>
            )}
          </div>

          <p className="mb-3 border border-[#0A0A0A] bg-[#D6D6D6]/40 p-2 text-xs leading-snug text-[#0A0A0A]">
            {currentStep?.description ?? 'Select an operation in the visualizer to trace execution.'}
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(currentStep?.memory ?? []).map((mem) => (
              <div
                key={mem.name}
                className={`border border-[#0A0A0A] p-2 transition-colors duration-150 ${
                  mem.changed ? 'bg-[#E2A418] text-[#0A0A0A]' : 'bg-[#FFFFFF] text-[#0A0A0A]'
                }`}
              >
                <div className="font-mono-code text-[10px] font-bold uppercase opacity-75">
                  {mem.name}
                </div>
                <div className="mt-0.5 truncate font-mono-code text-xs font-bold tabular-nums">
                  {mem.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
