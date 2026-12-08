'use client';

import { useState } from 'react';
import type { PlaygroundConfig } from '@/lib/dsa/types';
import type { PlaygroundRunResult } from '@/lib/cpp-runner';
import { Lightbulb, Play, RotateCcw } from 'lucide-react';

interface CodePlaygroundProps {
  moduleId: string;
  config: PlaygroundConfig;
  passed: boolean;
  onPass: () => void;
}

export default function CodePlayground({
  moduleId,
  config,
  passed,
  onPass,
}: CodePlaygroundProps) {
  const [code, setCode] = useState(config.starterCode);
  const [showHint, setShowHint] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PlaygroundRunResult | null>(null);

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    try {
      const response = await fetch('/api/cpp/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, userCode: code }),
      });
      const res = (await response.json()) as PlaygroundRunResult;
      setResult(res);
      if (res.passed) {
        onPass();
      }
    } catch (err) {
      setResult({
        passed: false,
        logs: [],
        error: err instanceof Error ? err.message : 'Failed to execute C++17 runner.',
        errorLine: null,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setCode(config.starterCode);
    setResult(null);
    setShowHint(false);
  };

  return (
    <div className="flex h-full flex-1 flex-col border border-[#0A0A0A] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
          03 // C++17 PLAYGROUND: {config.title}
        </span>
        {passed && (
          <span className="bg-[#E2A418] px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#0A0A0A]">
            VERIFIED
          </span>
        )}
      </div>

      <div className="border-b border-[#0A0A0A] bg-[#D6D6D6]/40 px-3 py-2 text-xs text-[#0A0A0A]">
        {config.instructions}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6] p-2.5">
        <button
          type="button"
          onClick={handleRun}
          disabled={running}
          className="btn-snap-red inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5" />
          {running ? '[ COMPILING C++17... ]' : '[ RUN C++ ]'}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="btn-snap inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          [ RESET ]
        </button>

        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className={`inline-flex items-center gap-1.5 border border-[#0A0A0A] px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
            showHint
              ? 'bg-[#E2A418] text-[#0A0A0A]'
              : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          [ HINT ]
        </button>
      </div>

      {showHint && (
        <div className="border-b border-[#0A0A0A] bg-[#E2A418] px-3 py-2 text-xs font-medium text-[#0A0A0A]">
          <span className="font-mono-code font-bold uppercase">[KEY HINT]: </span>
          {config.hint}
        </div>
      )}

      {/* Editable Code Editor */}
      <div
        className={`relative flex-1 bg-[#0A0A0A] ${
          result?.error ? 'min-h-[170px]' : 'min-h-[260px]'
        }`}
      >
        <label htmlFor={`playground-${moduleId}`} className="sr-only">
          Editable C++17 code editor for Module {moduleId}
        </label>
        <textarea
          id={`playground-${moduleId}`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="absolute top-3 left-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] resize-none border border-[#FFFFFF]/25 bg-[#0A0A0A] p-2.5 font-mono-code text-xs leading-relaxed text-[#FFFFFF] focus:border-[#E2A418] focus:outline-none"
        />
      </div>

      {/* Live Terminal Output */}
      <div className="border-t border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2.5 font-mono-code text-xs text-[#D6D6D6]">
        <div className="mb-1 flex items-center justify-between border-b border-[#FFFFFF]/20 pb-1 text-[10px] uppercase">
          <span>C++17 TERMINAL STDOUT</span>
          {result && (
            <span className={result.passed ? 'text-[#E2A418] font-bold' : 'text-[#C81010] font-bold'}>
              {result.passed ? 'ALL ASSERTIONS PASSED' : 'COMPILATION / TEST FAILED'}
            </span>
          )}
        </div>
        {!result ? (
          <div className="text-[#D6D6D6]/70">
            Press [ RUN C++ ] to compile with g++ (-std=c++17) and run assertions.
          </div>
        ) : (
          <div className="max-h-36 overflow-y-auto space-y-1">
            {result.logs.map((line, i) => (
              <div key={i} className="text-[#FFFFFF]">
                &gt; {line}
              </div>
            ))}
            {result.error && (
              <div className="bg-[#C81010] px-2 py-1 text-[#FFFFFF]">
                {result.errorLine ? `Line ${result.errorLine}: ` : ''}
                {result.error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
