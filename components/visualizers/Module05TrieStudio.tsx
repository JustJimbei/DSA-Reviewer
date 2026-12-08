'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  DEFAULT_TRIE_WORDS,
  TRIE_FIND_CODE,
  buildTrieStructure,
  computeStorageComparison,
  findPrefixMatches,
  traceTrieFind,
  type VisualTrieNode,
} from '@/lib/dsa/trie';

type TrieViewMode = 'non-compact' | 'compact' | 'patricia';

interface PositionedTrieNode {
  node: VisualTrieNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
  edgeLabel?: string;
}

function layoutTrie(
  nodes: Record<string, VisualTrieNode>,
  rootId: string
): PositionedTrieNode[] {
  const out: PositionedTrieNode[] = [];
  const root = nodes[rootId];
  if (!root) return out;

  // Assign leaf slots bottom-up for clean non-overlapping x coordinates
  let nextLeafX = 24;
  const coords = new Map<string, { x: number; y: number }>();

  function assignX(id: string, depth: number): number {
    const n = nodes[id];
    if (!n || n.edges.length === 0) {
      const x = nextLeafX;
      nextLeafX += 58;
      coords.set(id, { x, y: 24 + depth * 42 });
      return x;
    }
    const childXs = n.edges.map((e) => assignX(e.targetId, depth + 1));
    const avgX = childXs.reduce((a, b) => a + b, 0) / childXs.length;
    coords.set(id, { x: avgX, y: 24 + depth * 42 });
    return avgX;
  }

  assignX(rootId, 0);
  const maxX = Math.max(320, nextLeafX);
  const scale = maxX > 320 ? 300 / maxX : 1;

  function collect(id: string, px?: number, py?: number, edgeLabel?: string) {
    const n = nodes[id];
    const c = coords.get(id);
    if (!n || !c) return;
    const x = 14 + c.x * scale;
    const y = c.y;
    out.push({ node: n, x, y, parentX: px, parentY: py, edgeLabel });
    for (const e of n.edges) {
      collect(e.targetId, x, y, e.label);
    }
  }

  collect(rootId);
  return out;
}

export default function Module05TrieStudio() {
  const [words, setWords] = useState<string[]>(DEFAULT_TRIE_WORDS);
  const [mode, setMode] = useState<TrieViewMode>('non-compact');
  const [newWord, setNewWord] = useState('GOAT');
  const [query, setQuery] = useState('BI');
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const steps = useMemo(
    () => traceTrieFind(words, query || 'BIG', mode),
    [words, query, mode]
  );

  const activeStep = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];
  const structure = useMemo(() => buildTrieStructure(words, mode), [words, mode]);
  const layout = useMemo(
    () => layoutTrie(structure.nodes, structure.rootId),
    [structure]
  );
  const prefixMatches = useMemo(() => findPrefixMatches(words, query), [words, query]);
  const storage = useMemo(() => computeStorageComparison(words, 26), [words]);

  const handleAddWord = () => {
    const clean = newWord.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!clean || words.includes(clean)) return;
    setWords((prev) => [...prev, clean]);
    setNewWord('');
    setStepIdx(0);
  };

  const handleDeleteWord = (w: string) => {
    if (words.length <= 1) return;
    setWords((prev) => prev.filter((item) => item !== w));
    setStepIdx(0);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // TRIE VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] uppercase">
            {mode} ({Object.keys(structure.nodes).length} NODES)
          </span>
        </div>

        {/* Trie Variant Tabs */}
        <div className="flex flex-wrap border-b border-[#0A0A0A] bg-[#D6D6D6]">
          {(
            [
              { id: 'non-compact', label: '[ NON-COMPACT ]' },
              { id: 'compact', label: '[ COMPACT TRIE ]' },
              { id: 'patricia', label: '[ PATRICIA TRIE ]' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setMode(t.id);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                mode === t.id
                  ? 'bg-[#C81010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Dictionary & Prefix Controls */}
        <div className="grid grid-cols-1 gap-2 border-b border-[#0A0A0A] bg-[#FFFFFF] p-3 sm:grid-cols-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="trie-add" className="font-mono-code text-[11px] font-bold uppercase">
              ADD:
            </label>
            <input
              id="trie-add"
              type="text"
              maxLength={8}
              value={newWord}
              onChange={(e) => setNewWord(e.target.value.toUpperCase())}
              className="w-24 border border-[#0A0A0A] px-2 py-1 font-mono-code text-xs font-bold uppercase focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddWord}
              className="btn-snap-red px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
            >
              [ INSERT ]
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="trie-query" className="font-mono-code text-[11px] font-bold uppercase">
              FIND/PREFIX:
            </label>
            <input
              id="trie-query"
              type="text"
              maxLength={8}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value.toUpperCase());
                setStepIdx(0);
                setAutoRun(false);
              }}
              className="w-24 border border-[#0A0A0A] px-2 py-1 font-mono-code text-xs font-bold uppercase focus:outline-none"
            />
          </div>
        </div>

        {/* Word Chips (Delete) */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#0A0A0A] bg-[#D6D6D6]/50 px-3 py-2">
          {words.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => handleDeleteWord(w)}
              title="Click to delete word"
              className="border border-[#0A0A0A] bg-[#FFFFFF] px-2 py-0.5 font-mono-code text-[11px] font-bold hover:bg-[#C81010] hover:text-[#FFFFFF] cursor-pointer"
            >
              {w}$ ×
            </button>
          ))}
        </div>

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 min-h-[280px]"
          data-testid="visualizer-stage-05"
        >
          <svg
            viewBox={`0 0 340 ${Math.max(280, ...layout.map((i) => i.y + 24))}`}
            className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]"
          >
            {layout.map(
              (item) =>
                item.parentX !== undefined &&
                item.parentY !== undefined &&
                (() => {
                  const midX = (item.parentX + item.x) / 2;
                  const midY = (item.parentY + item.y) / 2;
                  const labelLen = item.edgeLabel?.length ?? 1;
                  const boxW = Math.max(18, labelLen * 6.5 + 8);
                  return (
                    <g key={`te-${item.node.id}`}>
                      <line
                        x1={item.parentX}
                        y1={item.parentY}
                        x2={item.x}
                        y2={item.y}
                        stroke={
                          activeStep?.activeNodes?.includes(item.node.id) ? '#C81010' : '#0A0A0A'
                        }
                        strokeWidth={activeStep?.activeNodes?.includes(item.node.id) ? '2.2' : '1.3'}
                      />
                      <rect
                        x={midX - boxW / 2}
                        y={midY - 7}
                        width={boxW}
                        height="14"
                        fill="#FFFFFF"
                        stroke="#0A0A0A"
                        strokeWidth="0.8"
                      />
                      <text
                        x={midX}
                        y={midY + 3}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="monospace"
                        fill="#C81010"
                      >
                        {item.edgeLabel}
                      </text>
                    </g>
                  );
                })()
            )}

            {layout.map((item) => {
              const isLeaf = item.node.isTerminal;
              const isActive = activeStep?.activeNodes?.includes(item.node.id);
              return (
                <g key={item.node.id}>
                  <rect
                    x={item.x - (isLeaf ? 22 : 8)}
                    y={item.y - 9}
                    width={isLeaf ? 44 : 16}
                    height="18"
                    fill={isLeaf ? '#E2A418' : isActive ? '#C81010' : '#FFFFFF'}
                    stroke="#0A0A0A"
                    strokeWidth="1.4"
                  />
                  {isLeaf && (
                    <text
                      x={item.x}
                      y={item.y + 3}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill="#0A0A0A"
                    >
                      {item.node.leafWord}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Storage & Prefix Match Summary */}
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono-code text-[11px]">
            <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-2">
              <div className="font-bold uppercase">PREFIX &quot;{query || '*'}&quot; MATCHES:</div>
              <div className="text-[#C81010] font-bold">
                {prefixMatches.length > 0 ? prefixMatches.join(', ') : 'NONE'}
              </div>
            </div>
            <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-2 tabular-nums">
              <div className="font-bold uppercase">ARRAY VS DE LA BRIANDAIS:</div>
              <div>
                Array: <strong>{storage.totalArrayPointerCells}</strong> ptrs | Linked:{' '}
                <strong>{storage.deLaBriandaisPointers}</strong> ptrs
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <ExecutionStepper
          title={`TRIE FIND("${query || 'BIG'}")`}
          codeLines={TRIE_FIND_CODE}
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
