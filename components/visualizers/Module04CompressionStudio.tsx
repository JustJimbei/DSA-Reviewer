'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  HUFFMAN_BUILD_CODE,
  SLIDE_HUFFMAN_DATASET,
  SLIDE_HUFFMAN_DATASET_2,
  THREADED_INORDER_CODE,
  buildDefaultThreadedTree,
  decodeHuffmanBits,
  encodeHuffmanString,
  extractHuffmanCodes,
  hasPrefixProperty,
  traceHuffmanBuild,
  traceThreadedInOrder,
  type HuffmanNode,
  type SymbolFreq,
} from '@/lib/dsa/huffman';

type Mod4Tab = 'huffman' | 'threaded';

function layoutHuffman(root: HuffmanNode | null) {
  const nodes: { id: string; label: string; weight: number; x: number; y: number; px?: number; py?: number; edgeBit?: string }[] = [];
  if (!root) return nodes;
  function walk(n: HuffmanNode, depth: number, minX: number, maxX: number, px?: number, py?: number, bit?: string) {
    const x = (minX + maxX) / 2;
    const y = 24 + depth * 46;
    nodes.push({
      id: n.id,
      label: n.symbol ?? '*',
      weight: n.weight,
      x,
      y,
      px,
      py,
      edgeBit: bit,
    });
    if (n.left) walk(n.left, depth + 1, minX, x, x, y, '0');
    if (n.right) walk(n.right, depth + 1, x, maxX, x, y, '1');
  }
  walk(root, 0, 12, 308);
  return nodes;
}

const THREADED_POS: Record<string, { x: number; y: number; value: number }> = {
  n50: { x: 160, y: 26, value: 50 },
  n40: { x: 96, y: 74, value: 40 },
  n60: { x: 224, y: 74, value: 60 },
  n30: { x: 64, y: 122, value: 30 },
  n45: { x: 128, y: 122, value: 45 },
  n65: { x: 256, y: 122, value: 65 },
  n20: { x: 36, y: 170, value: 20 },
};

export default function Module04CompressionStudio() {
  const [tab, setTab] = useState<Mod4Tab>('huffman');
  const [datasetIdx, setDatasetIdx] = useState<0 | 1>(0);
  const [messageInput, setMessageInput] = useState('BADDEED');
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const activeFreqs: SymbolFreq[] =
    datasetIdx === 0 ? SLIDE_HUFFMAN_DATASET : SLIDE_HUFFMAN_DATASET_2;

  const huffmanSteps = useMemo(() => traceHuffmanBuild(activeFreqs), [activeFreqs]);
  const threadedSteps = useMemo(() => traceThreadedInOrder(), []);
  const threadedInfo = useMemo(() => buildDefaultThreadedTree(), []);

  const activeHStep = huffmanSteps[Math.min(stepIdx, Math.max(0, huffmanSteps.length - 1))];
  const finalTree = huffmanSteps[huffmanSteps.length - 1]?.state.forest[0] ?? null;
  const codeTable = useMemo(() => extractHuffmanCodes(finalTree), [finalTree]);
  const encoded = useMemo(
    () => encodeHuffmanString(codeTable, messageInput),
    [codeTable, messageInput]
  );
  const decoded = useMemo(
    () => decodeHuffmanBits(finalTree, encoded.encoded),
    [finalTree, encoded.encoded]
  );

  const activeTStep = threadedSteps[Math.min(stepIdx, Math.max(0, threadedSteps.length - 1))];
  const rootToShow = activeHStep?.state.forest[0] ?? finalTree;
  const hNodes = useMemo(() => layoutHuffman(rootToShow), [rootToShow]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // STRUCTURAL VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] uppercase">
            {tab === 'huffman' ? 'GREEDY PREFIX CODING' : 'THREADED IN-ORDER'}
          </span>
        </div>

        <div className="flex flex-wrap border-b border-[#0A0A0A] bg-[#D6D6D6]">
          <button
            type="button"
            onClick={() => {
              setTab('huffman');
              setStepIdx(0);
              setAutoRun(false);
            }}
            className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              tab === 'huffman'
                ? 'bg-[#C81010] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
            }`}
          >
            [ HUFFMAN TREE & CODEC ]
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('threaded');
              setStepIdx(0);
              setAutoRun(false);
            }}
            className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              tab === 'threaded'
                ? 'bg-[#C81010] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
            }`}
          >
            [ THREADED BINARY TREE ]
          </button>
        </div>

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 min-h-[340px]"
          data-testid="visualizer-stage-04"
        >
          {tab === 'huffman' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDatasetIdx(0);
                    setMessageInput('BADDEED');
                    setStepIdx(0);
                  }}
                  className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
                    datasetIdx === 0 ? 'bg-[#0A0A0A] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
                  }`}
                >
                  [ A..E FREQUENCIES ]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDatasetIdx(1);
                    setMessageInput('SPENT');
                    setStepIdx(0);
                  }}
                  className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
                    datasetIdx === 1 ? 'bg-[#0A0A0A] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
                  }`}
                >
                  [ E,P,T,N,I,S PRESET ]
                </button>
                <span className="ml-auto bg-[#E2A418] px-2 py-0.5 font-mono-code text-[10px] font-bold text-[#0A0A0A]">
                  PREFIX-FREE: {hasPrefixProperty(Object.values(codeTable)) ? 'YES' : 'NO'}
                </span>
              </div>

              {/* Tree SVG */}
              <svg
                viewBox={`0 0 320 ${Math.max(210, ...hNodes.map((n) => n.y + 26))}`}
                className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]"
              >
                {hNodes.map(
                  (n) =>
                    n.px !== undefined &&
                    n.py !== undefined && (
                      <g key={`he-${n.id}`}>
                        <line
                          x1={n.px}
                          y1={n.py}
                          x2={n.x}
                          y2={n.y}
                          stroke={n.edgeBit === '0' ? '#0A0A0A' : '#C81010'}
                          strokeWidth="1.5"
                        />
                        <text
                          x={(n.px + n.x) / 2 - 4}
                          y={(n.py + n.y) / 2}
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                          fill={n.edgeBit === '0' ? '#0A0A0A' : '#C81010'}
                        >
                          {n.edgeBit}
                        </text>
                      </g>
                    )
                )}
                {hNodes.map((n) => {
                  const isLeaf = n.label !== '*';
                  const isMut = activeHStep?.mutatedNodes?.includes(n.id);
                  return (
                    <g key={n.id}>
                      <rect
                        x={n.x - 16}
                        y={n.y - 12}
                        width="32"
                        height="24"
                        fill={isMut ? '#E2A418' : isLeaf ? '#0A0A0A' : '#FFFFFF'}
                        stroke="#0A0A0A"
                        strokeWidth="1.5"
                      />
                      <text
                        x={n.x}
                        y={n.y + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                        fill={isLeaf && !isMut ? '#FFFFFF' : '#0A0A0A'}
                      >
                        {isLeaf ? `${n.label}:${n.weight}` : n.weight}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Encoder / Decoder */}
              <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-2.5 font-mono-code text-xs space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="huff-msg" className="font-bold uppercase">
                    ENCODE:
                  </label>
                  <input
                    id="huff-msg"
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="w-32 border border-[#0A0A0A] px-2 py-0.5 text-xs font-bold uppercase focus:outline-none"
                  />
                  <span className="text-[11px]">
                    CODES: {Object.entries(codeTable).map(([k, v]) => `${k}=${v}`).join('  ')}
                  </span>
                </div>
                <div>
                  <span className="font-bold">BITS ({encoded.encoded.length}): </span>
                  <span className="text-[#C81010] font-bold break-all">
                    {encoded.encoded || '—'}
                  </span>
                </div>
                <div>
                  <span className="font-bold">DECODED: </span>
                  <span className="bg-[#E2A418] px-1 font-bold text-[#0A0A0A]">
                    {decoded.decoded || '—'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap justify-between border border-[#0A0A0A] bg-[#FFFFFF] p-2.5 font-mono-code text-xs">
                <span>TOTAL LINKS (2n): <strong>{threadedInfo.totalLinks}</strong></span>
                <span className="bg-[#E2A418] px-1.5 font-bold text-[#0A0A0A]">
                  RECLAIMED NULLS (n+1): {threadedInfo.reclaimedNullLinks}
                </span>
              </div>

              <svg viewBox="0 0 320 205" className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]">
                {/* Structural Child Edges */}
                {threadedInfo.nodes.map((node) => {
                  const p = THREADED_POS[node.id];
                  return (
                    <g key={`links-${node.id}`}>
                      {!node.lThread && node.leftId && THREADED_POS[node.leftId] && (
                        <line
                          x1={p.x}
                          y1={p.y}
                          x2={THREADED_POS[node.leftId].x}
                          y2={THREADED_POS[node.leftId].y}
                          stroke="#0A0A0A"
                          strokeWidth="1.5"
                        />
                      )}
                      {!node.rThread && node.rightId && THREADED_POS[node.rightId] && (
                        <line
                          x1={p.x}
                          y1={p.y}
                          x2={THREADED_POS[node.rightId].x}
                          y2={THREADED_POS[node.rightId].y}
                          stroke="#0A0A0A"
                          strokeWidth="1.5"
                        />
                      )}
                      {/* Right In-Order Thread Dashed Vermilion */}
                      {node.rThread && node.rightId && THREADED_POS[node.rightId] && (
                        <path
                          d={`M ${p.x + 12} ${p.y + 8} Q ${(p.x + THREADED_POS[node.rightId].x) / 2 + 12} ${Math.max(p.y, THREADED_POS[node.rightId].y) + 28} ${THREADED_POS[node.rightId].x} ${THREADED_POS[node.rightId].y + 12}`}
                          fill="none"
                          stroke="#C81010"
                          strokeWidth={
                            activeTStep?.state.usedThreadEdge === `thread-${node.id}-${node.rightId}`
                              ? '2.8'
                              : '1.3'
                          }
                          strokeDasharray="4 3"
                        />
                      )}
                    </g>
                  );
                })}

                {threadedInfo.nodes.map((node) => {
                  const p = THREADED_POS[node.id];
                  const isCurr = activeTStep?.state.currentId === node.id;
                  const isVis = activeTStep?.state.visited.includes(node.value);
                  return (
                    <g key={node.id}>
                      <rect
                        x={p.x - 16}
                        y={p.y - 12}
                        width="32"
                        height="24"
                        fill={isCurr ? '#E2A418' : isVis ? '#C81010' : '#FFFFFF'}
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
                        fill={isVis && !isCurr ? '#FFFFFF' : '#0A0A0A'}
                      >
                        {node.value}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="border border-[#0A0A0A] bg-[#FFFFFF] px-3 py-1.5 font-mono-code text-xs">
                DASHED RED = RIGHT IN-ORDER THREAD (STACK-FREE JUMP)
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6">
        {tab === 'huffman' ? (
          <ExecutionStepper
            title="HUFFMAN TREE BUILD"
            codeLines={HUFFMAN_BUILD_CODE}
            steps={huffmanSteps}
            stepIndex={stepIdx}
            onStepChange={setStepIdx}
            isAutoRunning={autoRun}
            onToggleAutoRun={() => setAutoRun((v) => !v)}
          />
        ) : (
          <ExecutionStepper
            title="THREADED IN-ORDER (ITERATIVE)"
            codeLines={THREADED_INORDER_CODE}
            steps={threadedSteps}
            stepIndex={stepIdx}
            onStepChange={setStepIdx}
            isAutoRunning={autoRun}
            onToggleAutoRun={() => setAutoRun((v) => !v)}
          />
        )}
      </div>
    </div>
  );
}
