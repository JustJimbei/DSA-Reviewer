'use client';

import { useState } from 'react';
import type { CodeTokenCallout } from '@/lib/dsa/types';

interface TokenCalloutBarProps {
  callouts: CodeTokenCallout[];
}

export default function TokenCalloutBar({ callouts }: TokenCalloutBarProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const current = callouts[activeIdx] ?? callouts[0];

  return (
    <div className="border border-[#0A0A0A] bg-[#FFFFFF]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
        <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
          HOVER / FOCUS CODE TOKEN CALLOUTS
        </span>
        <span className="bg-[#E2A418] px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#0A0A0A]">
          INSPECTOR
        </span>
      </div>
      <div className="flex flex-wrap gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6]/50 p-3">
        {callouts.map((c, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={c.token}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-xs font-semibold transition-colors duration-100 cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#C81010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
              }`}
            >
              {c.token}
            </button>
          );
        })}
      </div>
      {current && (
        <div className="p-3">
          <div className="font-mono-code text-xs font-bold uppercase text-[#C81010]">
            {current.title}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#0A0A0A]">
            {current.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
