'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  DEFAULT_BINARY_TREE,
  INORDER_CODE,
  LEVEL_ORDER_CODE,
  POSTORDER_CODE,
  PREORDER_CODE,
  SLIDE_EXPRESSION_TREE,
  getExpressionNotations,
  skewedArraySlotsNeeded,
  toOneIndexedArray,
  traceBinaryTraversal,
  type BinaryTreeNodeData,
} from '@/lib/dsa/trees';

type TreeStudioMode = 'traversals' | 'array-vs-linked' | 'expression';
type TraversalKind = 'preorder' | 'inorder' | 'postorder' | 'levelorder';

interface PositionedNode {
  node: BinaryTreeNodeData;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutTree(root: BinaryTreeNodeData): PositionedNode[] {
  const result: PositionedNode[] = [];
  function walk(
    node: BinaryTreeNodeData | null | undefined,
    depth: number,
    minX: number,
    maxX: number,
    parentX?: number,
    parentY?: number
  ) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = 26 + depth * 48;
    result.push({ node, x, y, parentX, parentY });
    walk(node.left, depth + 1, minX, x, x, y);
    walk(node.right, depth + 1, x, maxX, x, y);
  }
  walk(root, 0, 12, 308);
  return result;
}

export default function Module02TreesStudio() {
  const [studioMode, setStudioMode] = useState<TreeStudioMode>('traversals');
  const [traversalMode, setTraversalMode] = useState<TraversalKind>('inorder');
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);
  const [skewDepth, setSkewDepth] = useState(4);
  const [exprVars, setExprVars] = useState({ a: 2, b: 3, c: 9, d: 4, e: 1, f: 4 });

  const steps = useMemo(
    () => traceBinaryTraversal(DEFAULT_BINARY_TREE, traversalMode),
    [traversalMode]
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];
  const positioned = useMemo(() => layoutTree(DEFAULT_BINARY_TREE), []);
  const oneIndexed = useMemo(() => toOneIndexedArray(DEFAULT_BINARY_TREE), []);
  const exprData = useMemo(
    () => getExpressionNotations(SLIDE_EXPRESSION_TREE, exprVars),
    [exprVars]
  );

  const codeMap: Record<TraversalKind, string[]> = {
    preorder: PREORDER_CODE,
    inorder: INORDER_CODE,
    postorder: POSTORDER_CODE,
    levelorder: LEVEL_ORDER_CODE,
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Part 1: Visualizer */}
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // STRUCTURAL VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] uppercase">
            {studioMode}
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap border-b border-[#0A0A0A] bg-[#D6D6D6]">
          {(
            [
              { id: 'traversals', label: '[ TRAVERSALS & PROJECTION ]' },
              { id: 'array-vs-linked', label: '[ 1-INDEXED ARRAY VS LINKED ]' },
              { id: 'expression', label: '[ EXPRESSION TREE ]' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStudioMode(t.id)}
              className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                studioMode === t.id
                  ? 'bg-[#C81010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 min-h-[340px]"
          data-testid="visualizer-stage-02"
        >
          {studioMode === 'traversals' && (
            <>
              <div className="mb-3 flex flex-wrap gap-2">
                {(['preorder', 'inorder', 'postorder', 'levelorder'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setTraversalMode(k);
                      setStepIdx(0);
                      setAutoRun(false);
                    }}
                    className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
                      traversalMode === k
                        ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#C81010] hover:text-[#FFFFFF]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <svg viewBox="0 0 320 230" className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]">
                {/* Projection Squishing Lines for Inorder */}
                {traversalMode === 'inorder' &&
                  positioned.map((p) => (
                    <line
                      key={`proj-${p.node.id}`}
                      x1={p.x}
                      y1={p.y + 12}
                      x2={p.x}
                      y2={208}
                      stroke="#0A0A0A"
                      strokeOpacity="0.22"
                      strokeDasharray="3 3"
                    />
                  ))}

                {/* Tree Edges */}
                {positioned.map(
                  (p) =>
                    p.parentX !== undefined &&
                    p.parentY !== undefined && (
                      <line
                        key={`edge-${p.node.id}`}
                        x1={p.parentX}
                        y1={p.parentY}
                        x2={p.x}
                        y2={p.y}
                        stroke="#0A0A0A"
                        strokeWidth="1.5"
                      />
                    )
                )}

                {/* Tree Nodes */}
                {positioned.map((p) => {
                  const isVisited = currentStep?.state.visited.includes(p.node.label);
                  const isCurrent = currentStep?.state.currentNodeId === p.node.id;
                  const fill = isCurrent ? '#E2A418' : isVisited ? '#C81010' : '#FFFFFF';
                  const txt = isVisited && !isCurrent ? '#FFFFFF' : '#0A0A0A';
                  return (
                    <g key={p.node.id}>
                      <rect
                        x={p.x - 13}
                        y={p.y - 12}
                        width="26"
                        height="24"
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
                        fill={txt}
                      >
                        {p.node.label}
                      </text>
                      {traversalMode === 'inorder' && (
                        <text
                          x={p.x}
                          y={222}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                          fill={isVisited ? '#C81010' : '#0A0A0A'}
                        >
                          {p.node.label}
                        </text>
                      )}
                    </g>
                  );
                })}
                {traversalMode === 'inorder' && (
                  <line x1="8" y1="208" x2="312" y2="208" stroke="#0A0A0A" strokeWidth="1" />
                )}
              </svg>

              <div className="mt-3 border border-[#0A0A0A] bg-[#FFFFFF] p-2 font-mono-code text-xs">
                <span className="font-bold">VISITED OUTPUT: </span>
                <span className="text-[#C81010] font-bold">
                  {currentStep?.state.visited.join(' -> ') || '∅'}
                </span>
              </div>
            </>
          )}

          {studioMode === 'array-vs-linked' && (
            <div className="space-y-4">
              <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-3">
                <div className="font-mono-code text-xs font-bold uppercase">
                  1-INDEXED ARRAY REPRESENTATION (SLOT 0 BLANK)
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1 font-mono-code text-[11px] tabular-nums">
                  {oneIndexed.map((val, idx) => (
                    <div
                      key={idx}
                      className={`border border-[#0A0A0A] p-1 text-center ${
                        idx === 0
                          ? 'bg-[#0A0A0A] text-[#FFFFFF]'
                          : val
                          ? 'bg-[#E2A418] font-bold text-[#0A0A0A]'
                          : 'bg-[#D6D6D6]/50 text-[#0A0A0A]/50'
                      }`}
                    >
                      <div className="text-[9px]">{idx}</div>
                      <div>{val ?? '—'}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="skew-slider" className="font-mono-code text-xs font-bold uppercase">
                    RIGHT-SKEWED TREE HEIGHT (n = {skewDepth}):
                  </label>
                  <span className="bg-[#C81010] px-2 py-0.5 font-mono-code text-xs font-bold text-[#FFFFFF] tabular-nums">
                    {skewedArraySlotsNeeded(skewDepth)} ARRAY SLOTS NEEDED
                  </span>
                </div>
                <input
                  id="skew-slider"
                  type="range"
                  min={2}
                  max={8}
                  value={skewDepth}
                  onChange={(e) => setSkewDepth(Number(e.target.value))}
                  className="mt-2 w-full accent-[#C81010]"
                />
                <p className="mt-1 text-xs text-[#0A0A0A]">
                  Linked <code className="font-mono-code font-bold">BinaryTreeNode</code> allocates only{' '}
                  <strong>{skewDepth}</strong> nodes, whereas 1-indexed array mapping wastes{' '}
                  <strong>{skewedArraySlotsNeeded(skewDepth) - skewDepth}</strong> empty slots (2^n - 1 total).
                </p>
              </div>
            </div>
          )}

          {studioMode === 'expression' && (
            <div className="space-y-3">
              <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-3 font-mono-code text-xs">
                <div className="font-bold uppercase text-[#C81010]">
                  EXPRESSION TREE: ((a + b) * (c - d)) / (e + f)
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {(['a', 'b', 'c', 'd', 'e', 'f'] as const).map((k) => (
                    <div key={k} className="border border-[#0A0A0A] p-1.5">
                      <label htmlFor={`expr-${k}`} className="block text-[10px] font-bold uppercase">
                        {k}
                      </label>
                      <input
                        id={`expr-${k}`}
                        type="number"
                        value={exprVars[k]}
                        onChange={(ev) =>
                          setExprVars((prev) => ({ ...prev, [k]: Number(ev.target.value) }))
                        }
                        className="w-full font-mono-code text-xs font-bold focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#0A0A0A] border border-[#0A0A0A] bg-[#FFFFFF] font-mono-code text-xs">
                <div className="p-2.5">
                  <span className="font-bold uppercase">PREFIX (PREORDER): </span>
                  <span>{exprData.prefix}</span>
                </div>
                <div className="p-2.5">
                  <span className="font-bold uppercase">INFIX (INORDER SANS PARENS): </span>
                  <span>{exprData.infixUnparenthesized}</span>
                </div>
                <div className="p-2.5">
                  <span className="font-bold uppercase">POSTFIX (POSTORDER): </span>
                  <span className="text-[#C81010] font-bold">{exprData.postfix}</span>
                </div>
                <div className="bg-[#E2A418] p-2.5 font-bold text-[#0A0A0A]">
                  EVALUATED VALUE: {exprData.value.toFixed(2)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Part 2: Stepper */}
      <div className="lg:col-span-6">
        <ExecutionStepper
          title={`${traversalMode.toUpperCase()} TRAVERSAL`}
          codeLines={codeMap[traversalMode]}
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
