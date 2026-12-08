'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  BST_FIND_CODE,
  BST_INSERT_CODE,
  BST_REMOVE_CODE,
  DEFAULT_BST_VALUES,
  buildBstFromValues,
  getBstHeight,
  traceBstFind,
  traceBstInsert,
  traceBstRemove,
  type BstNode,
  type BstTraceState,
} from '@/lib/dsa/bst';
import type { ExecutionStep } from '@/lib/dsa/types';

interface BstPos {
  value: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutBst(root: BstNode | null): BstPos[] {
  const out: BstPos[] = [];
  function walk(
    node: BstNode | null,
    depth: number,
    minX: number,
    maxX: number,
    px?: number,
    py?: number
  ) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = 26 + depth * 46;
    out.push({ value: node.value, x, y, parentX: px, parentY: py });
    walk(node.left, depth + 1, minX, x, x, y);
    walk(node.right, depth + 1, x, maxX, x, y);
  }
  walk(root, 0, 14, 306);
  return out;
}

export default function Module03BstStudio() {
  const [tree, setTree] = useState<BstNode | null>(() =>
    buildBstFromValues(DEFAULT_BST_VALUES)
  );
  const [inputKey, setInputKey] = useState('13');
  const [removeStrategy, setRemoveStrategy] = useState<'rightMin' | 'leftMax'>('rightMin');
  const [opMode, setOpMode] = useState<'find' | 'insert' | 'remove'>('find');
  const [steps, setSteps] = useState<ExecutionStep<BstTraceState>[]>(() =>
    traceBstFind(buildBstFromValues(DEFAULT_BST_VALUES), 13)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const runOp = (mode: 'find' | 'insert' | 'remove') => {
    const num = Number(inputKey);
    if (!Number.isFinite(num)) return;
    setOpMode(mode);
    setStepIdx(0);
    setAutoRun(false);

    let nextSteps: ExecutionStep<BstTraceState>[];
    if (mode === 'find') {
      nextSteps = traceBstFind(tree, num);
    } else if (mode === 'insert') {
      nextSteps = traceBstInsert(tree, num);
      const lastTree = nextSteps[nextSteps.length - 1]?.state.tree ?? tree;
      setTree(lastTree);
    } else {
      nextSteps = traceBstRemove(tree, num, removeStrategy);
      const lastTree = nextSteps[nextSteps.length - 1]?.state.tree ?? tree;
      setTree(lastTree);
    }
    setSteps(nextSteps);
  };

  const loadPreset = (values: number[]) => {
    const nextTree = buildBstFromValues(values);
    setTree(nextTree);
    setOpMode('find');
    setSteps(traceBstFind(nextTree, values[values.length - 1]));
    setInputKey(String(values[values.length - 1]));
    setStepIdx(0);
    setAutoRun(false);
  };

  const currentStep = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];
  const displayTree = currentStep?.state.tree ?? tree;
  const positions = useMemo(() => layoutBst(displayTree), [displayTree]);
  const height = getBstHeight(displayTree);

  const codeMap = {
    find: BST_FIND_CODE,
    insert: BST_INSERT_CODE,
    remove: BST_REMOVE_CODE,
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // BST STRUCTURAL VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] tabular-nums">
            HEIGHT: {height}
          </span>
        </div>

        {/* Presets & Strategy */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6] p-2.5">
          <button
            type="button"
            onClick={() => loadPreset(DEFAULT_BST_VALUES)}
            className="btn-snap px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ BALANCED SLIDE BST ]
          </button>
          <button
            type="button"
            onClick={() => loadPreset([1, 2, 3, 4, 5, 6])}
            className="btn-snap px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ SORTED SKEW O(N) ]
          </button>
          <button
            type="button"
            onClick={() =>
              setRemoveStrategy((s) => (s === 'rightMin' ? 'leftMax' : 'rightMin'))
            }
            className="ml-auto border border-[#0A0A0A] bg-[#E2A418] px-2 py-1 font-mono-code text-[10px] font-bold uppercase text-[#0A0A0A] cursor-pointer"
          >
            2-CHILD: {removeStrategy === 'rightMin' ? 'RIGHT-MIN' : 'LEFT-MAX'}
          </button>
        </div>

        {/* Operations */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#FFFFFF] p-3">
          <label htmlFor="bst-key" className="font-mono-code text-xs font-bold uppercase">
            KEY X:
          </label>
          <input
            id="bst-key"
            type="number"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            className="w-20 border border-[#0A0A0A] px-2 py-1 font-mono-code text-xs font-bold focus:border-[#C81010] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => runOp('find')}
            className="btn-snap px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ FIND(X) ]
          </button>
          <button
            type="button"
            onClick={() => runOp('insert')}
            className="btn-snap-red px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ INSERT(X) ]
          </button>
          <button
            type="button"
            onClick={() => runOp('remove')}
            className="btn-snap px-2.5 py-1.5 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ REMOVE(X) ]
          </button>
        </div>

        <div
          className="flex flex-1 flex-col items-center justify-center bg-[#F4F4F4] p-4 min-h-[290px]"
          data-testid="visualizer-stage-03"
        >
          <svg
            viewBox={`0 0 320 ${Math.max(265, ...positions.map((p) => p.y + 28))}`}
            className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]"
          >
            {positions.map(
              (p) =>
                p.parentX !== undefined &&
                p.parentY !== undefined && (
                  <line
                    key={`e-${p.value}`}
                    x1={p.parentX}
                    y1={p.parentY}
                    x2={p.x}
                    y2={p.y}
                    stroke="#0A0A0A"
                    strokeWidth="1.5"
                  />
                )
            )}
            {positions.map((p) => {
              const isMut = currentStep?.mutatedNodes?.includes(`bst-${p.value}`);
              const isActive = currentStep?.activeNodes?.includes(`bst-${p.value}`);
              const fill = isMut ? '#E2A418' : isActive ? '#C81010' : '#FFFFFF';
              const textFill = isActive && !isMut ? '#FFFFFF' : '#0A0A0A';
              return (
                <g key={p.value}>
                  <rect
                    x={p.x - 14}
                    y={p.y - 13}
                    width="28"
                    height="26"
                    fill={fill}
                    stroke="#0A0A0A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={p.x}
                    y={p.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill={textFill}
                  >
                    {p.value}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="mt-2 w-full border border-[#0A0A0A] bg-[#FFFFFF] px-3 py-1.5 font-mono-code text-xs">
            <span className="font-bold uppercase">STATUS: </span>
            <span className="font-bold text-[#C81010]">
              {currentStep?.state.resultMessage ?? 'READY'}
            </span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <ExecutionStepper
          title={`BST ${opMode.toUpperCase()}(X)`}
          codeLines={codeMap[opMode]}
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
