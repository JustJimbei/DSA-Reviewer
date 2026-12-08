'use client';

import { useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  DEFAULT_MIN_HEAP,
  HEAP_DELETEMIN_CODE,
  HEAP_INSERT_CODE,
  traceHeapDeleteRoot,
  traceHeapInsert,
  type HeapMode,
  type HeapTraceState,
} from '@/lib/dsa/heap';
import type { ExecutionStep } from '@/lib/dsa/types';

export default function Module06HeapStudio() {
  const [heapArr, setHeapArr] = useState<(number | null)[]>(DEFAULT_MIN_HEAP);
  const [heapMode, setHeapMode] = useState<HeapMode>('min');
  const [insertVal, setInsertVal] = useState('3');
  const [opKind, setOpKind] = useState<'insert' | 'delete'>('insert');
  const [steps, setSteps] = useState<ExecutionStep<HeapTraceState>[]>(() =>
    traceHeapInsert(DEFAULT_MIN_HEAP, 3, 'min')
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const handleInsert = () => {
    const x = Number(insertVal);
    if (!Number.isFinite(x)) return;
    const nextSteps = traceHeapInsert(heapArr, x, heapMode);
    setOpKind('insert');
    setSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    setHeapArr(nextSteps[nextSteps.length - 1].state.array);
  };

  const handleDeleteRoot = () => {
    const nextSteps = traceHeapDeleteRoot(heapArr, heapMode);
    if (nextSteps.length === 0) return;
    setOpKind('delete');
    setSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    setHeapArr(nextSteps[nextSteps.length - 1].state.array);
  };

  const handleModeSwitch = (nextMode: HeapMode) => {
    const base =
      nextMode === 'min'
        ? [null, 4, 8, 6, 14, 9, 7, 18]
        : [null, 18, 14, 7, 9, 8, 5, 6];
    setHeapMode(nextMode);
    setHeapArr(base);
    setOpKind('insert');
    setSteps(traceHeapInsert(base, nextMode === 'min' ? 3 : 20, nextMode));
    setInsertVal(nextMode === 'min' ? '3' : '20');
    setStepIdx(0);
    setAutoRun(false);
  };

  const currentStep = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];
  const displayArr = currentStep?.state.array ?? heapArr;
  const holeIndex = currentStep?.state.holeIndex ?? null;
  const floatingVal = currentStep?.state.floatingValue ?? null;
  const n = Math.max(0, displayArr.length - 1);
  const h = n > 0 ? Math.floor(Math.log2(n)) + 1 : 0;

  // Compute SVG positions for 1-indexed binary heap slots 1..15
  const nodePositions: Array<{ x: number; y: number } | undefined> = [];
  for (let i = 1; i < displayArr.length && i <= 15; i++) {
    const level = Math.floor(Math.log2(i));
    const levelStart = Math.pow(2, level);
    const posInLevel = i - levelStart;
    const slotsInLevel = Math.pow(2, level);
    const x = ((posInLevel + 0.5) / slotsInLevel) * 300 + 10;
    const y = 26 + level * 46;
    nodePositions[i] = { x, y };
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // BINARY HEAP VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] tabular-nums">
            N = {n} | H = {h} ({Math.pow(2, Math.max(0, h - 1))} &lt;= {n} &lt;= {Math.pow(2, h) - 1})
          </span>
        </div>

        {/* Min/Max Toggle & Actions */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6] p-2.5">
          <button
            type="button"
            onClick={() => handleModeSwitch('min')}
            className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              heapMode === 'min' ? 'bg-[#0A0A0A] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
            }`}
          >
            [ MIN-HEAP ]
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('max')}
            className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              heapMode === 'max' ? 'bg-[#0A0A0A] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
            }`}
          >
            [ MAX-HEAP ]
          </button>
          <div className="ml-auto flex items-center gap-1.5">
            <label htmlFor="heap-val" className="font-mono-code text-[11px] font-bold uppercase">
              X:
            </label>
            <input
              id="heap-val"
              type="number"
              value={insertVal}
              onChange={(e) => setInsertVal(e.target.value)}
              className="w-16 border border-[#0A0A0A] bg-[#FFFFFF] px-2 py-1 font-mono-code text-xs font-bold focus:outline-none"
            />
            <button
              type="button"
              onClick={handleInsert}
              className="btn-snap-red px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
            >
              [ INSERT(X) ]
            </button>
            <button
              type="button"
              onClick={handleDeleteRoot}
              className="btn-snap px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
            >
              [{heapMode === 'min' ? ' DELETEMIN ' : ' DELETEMAX '}]
            </button>
          </div>
        </div>

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 min-h-[300px]"
          data-testid="visualizer-stage-06"
        >
          {/* Tree Representation */}
          <svg viewBox="0 0 320 200" className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]">
            {nodePositions.map((pos, idx) => {
              if (!pos || idx <= 1) return null;
              const parentPos = nodePositions[Math.floor(idx / 2)];
              if (!parentPos) return null;
              return (
                <line
                  key={`he-${idx}`}
                  x1={parentPos.x}
                  y1={parentPos.y}
                  x2={pos.x}
                  y2={pos.y}
                  stroke="#0A0A0A"
                  strokeWidth="1.5"
                />
              );
            })}
            {nodePositions.map((pos, idx) => {
              if (!pos) return null;
              const val = displayArr[idx];
              const isHole = idx === holeIndex;
              const isMut = currentStep?.mutatedNodes?.includes(`heap-${idx}`);
              const isAct = currentStep?.activeNodes?.includes(`heap-${idx}`);
              const fill = isHole
                ? '#E2A418'
                : isMut
                ? '#E2A418'
                : isAct
                ? '#C81010'
                : '#FFFFFF';
              const txt = isAct && !isHole && !isMut ? '#FFFFFF' : '#0A0A0A';
              return (
                <g key={`hn-${idx}`}>
                  <rect
                    x={pos.x - 16}
                    y={pos.y - 12}
                    width="32"
                    height="24"
                    fill={fill}
                    stroke="#0A0A0A"
                    strokeWidth="1.5"
                    strokeDasharray={isHole ? '3 2' : undefined}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill={txt}
                  >
                    {isHole ? `(${floatingVal ?? '?'})` : val}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 22}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="monospace"
                    fill="#0A0A0A"
                    opacity="0.7"
                  >
                    [{idx}]
                  </text>
                </g>
              );
            })}
          </svg>

          {/* 1-Indexed Array Strip */}
          <div className="mt-3 border border-[#0A0A0A] bg-[#FFFFFF] p-2.5">
            <div className="mb-1.5 flex items-center justify-between font-mono-code text-[10px] font-bold uppercase">
              <span>1-INDEXED ARRAY MEMORY (SLOT 0 BLANK)</span>
              <span>PARENT = floor(i/2) // CHILDREN = 2i, 2i+1</span>
            </div>
            <div className="grid grid-cols-8 gap-1 font-mono-code text-xs tabular-nums sm:grid-cols-10">
              {displayArr.map((val, idx) => {
                const isHole = idx === holeIndex;
                return (
                  <div
                    key={idx}
                    className={`border border-[#0A0A0A] p-1 text-center ${
                      idx === 0
                        ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                        : isHole
                        ? 'bg-[#E2A418] font-bold text-[#0A0A0A]'
                        : idx === 1
                        ? 'bg-[#C81010] font-bold text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#0A0A0A]'
                    }`}
                  >
                    <div className="text-[9px] opacity-75">[{idx}]</div>
                    <div className="font-bold">
                      {idx === 0 ? '—' : isHole ? 'HOLE' : val}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <ExecutionStepper
          title={
            opKind === 'insert'
              ? `PERCOLATE UP (${heapMode.toUpperCase()})`
              : `PERCOLATE DOWN (${heapMode.toUpperCase()})`
          }
          codeLines={opKind === 'insert' ? HEAP_INSERT_CODE : HEAP_DELETEMIN_CODE}
          steps={steps}
          stepIndex={stepIdx}
          onStepChange={setStepIdx}
          isAutoRunning={autoRun}
          onToggleAutoRun={() => setAutoRun((v) => !v)}
        />
      </div>
    </div>
  );
}
