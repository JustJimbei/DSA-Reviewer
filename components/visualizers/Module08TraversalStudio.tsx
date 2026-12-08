'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  BFS_CODE,
  DFS_CODE,
  EULER_CODE,
  SLIDE_EULER_GRAPH,
  SLIDE_TRAVERSAL_GRAPH,
  traceEulerCircuit,
  traceGraphBFS,
  traceGraphDFS,
} from '@/lib/dsa/graphs';

type TraversalStudioTab = 'dfs' | 'bfs' | 'euler';

export default function Module08TraversalStudio() {
  const [tab, setTab] = useState<TraversalStudioTab>('dfs');
  const [startVertex, setStartVertex] = useState('1');
  const [traverseAll, setTraverseAll] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const dfsSteps = useMemo(
    () => traceGraphDFS(SLIDE_TRAVERSAL_GRAPH, startVertex, traverseAll),
    [startVertex, traverseAll]
  );
  const bfsSteps = useMemo(
    () => traceGraphBFS(SLIDE_TRAVERSAL_GRAPH, startVertex, traverseAll),
    [startVertex, traverseAll]
  );
  const eulerSteps = useMemo(() => traceEulerCircuit(SLIDE_EULER_GRAPH, 'A'), []);

  const activeGraph = tab === 'euler' ? SLIDE_EULER_GRAPH : SLIDE_TRAVERSAL_GRAPH;
  const vMap = useMemo(
    () => new Map(activeGraph.vertices.map((v) => [v.id, v])),
    [activeGraph]
  );

  const currentDfsBfs =
    tab === 'dfs'
      ? dfsSteps[Math.min(stepIdx, Math.max(0, dfsSteps.length - 1))]
      : bfsSteps[Math.min(stepIdx, Math.max(0, bfsSteps.length - 1))];
  const currentEuler = eulerSteps[Math.min(stepIdx, Math.max(0, eulerSteps.length - 1))];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // GRAPH TRAVERSAL &amp; EULER VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] uppercase">
            {tab === 'euler' ? 'HIERHOLZER SPLICE' : 'ADJ LIST O(E) VS MATRIX O(N^2)'}
          </span>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap border-b border-[#0A0A0A] bg-[#D6D6D6]">
          {(
            [
              { id: 'dfs', label: '[ DFS (RECURSIVE) ]' },
              { id: 'bfs', label: '[ BFS (FIFO QUEUE) ]' },
              { id: 'euler', label: '[ EULER CIRCUIT SPLICE ]' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#C81010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== 'euler' && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#FFFFFF] p-2.5 font-mono-code text-xs">
            <label htmlFor="m8-start" className="font-bold uppercase">
              START VERTEX:
            </label>
            <select
              id="m8-start"
              value={startVertex}
              onChange={(e) => {
                setStartVertex(e.target.value);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className="border border-[#0A0A0A] bg-[#FFFFFF] px-2 py-1 font-mono-code text-xs font-bold"
            >
              {SLIDE_TRAVERSAL_GRAPH.vertices.map((v) => (
                <option key={v.id} value={v.id}>
                  Vertex {v.id}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setTraverseAll((v) => !v);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className={`ml-auto border border-[#0A0A0A] px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer ${
                traverseAll ? 'bg-[#E2A418] text-[#0A0A0A]' : 'bg-[#FFFFFF]'
              }`}
            >
              ALL COMPONENTS: {traverseAll ? 'ON' : 'OFF'}
            </button>
          </div>
        )}

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 min-h-[290px]"
          data-testid="visualizer-stage-08"
        >
          <svg viewBox="0 0 320 190" className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]">
            {activeGraph.edges.map((e, idx) => {
              const u = vMap.get(e.u);
              const v = vMap.get(e.v);
              if (!u || !v) return null;
              const x1 = u.x * 3.0 + 10;
              const y1 = u.y * 1.7 + 10;
              const x2 = v.x * 3.0 + 10;
              const y2 = v.y * 1.7 + 10;

              let isActiveEdge = false;
              if (tab === 'euler') {
                const key = [e.u, e.v].sort().join('--');
                isActiveEdge = currentEuler?.state.usedEdges.includes(key) ?? false;
              } else if (currentDfsBfs?.state.activeEdge) {
                const [au, av] = currentDfsBfs.state.activeEdge;
                isActiveEdge = (au === e.u && av === e.v) || (au === e.v && av === e.u);
              }

              return (
                <line
                  key={`${e.u}-${e.v}-${idx}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isActiveEdge ? '#C81010' : '#0A0A0A'}
                  strokeWidth={isActiveEdge ? '2.6' : '1.4'}
                />
              );
            })}

            {activeGraph.vertices.map((v) => {
              const x = v.x * 3.0 + 10;
              const y = v.y * 1.7 + 10;
              const isCurrent =
                tab === 'euler'
                  ? currentEuler?.state.activeVertex === v.id
                  : currentDfsBfs?.state.currentVertex === v.id;
              const isVisited =
                tab === 'euler'
                  ? currentEuler?.state.splicedCircuit.includes(v.id)
                  : currentDfsBfs?.state.visited.includes(v.id);

              const fill = isCurrent ? '#E2A418' : isVisited ? '#C81010' : '#FFFFFF';
              const txt = isVisited && !isCurrent ? '#FFFFFF' : '#0A0A0A';
              return (
                <g key={v.id}>
                  <rect
                    x={x - 13}
                    y={y - 12}
                    width="26"
                    height="24"
                    fill={fill}
                    stroke="#0A0A0A"
                    strokeWidth="1.6"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill={txt}
                  >
                    {v.id}
                  </text>
                </g>
              );
            })}
          </svg>

          {tab === 'euler' ? (
            <div className="mt-3 space-y-1.5 border border-[#0A0A0A] bg-[#FFFFFF] p-2.5 font-mono-code text-xs">
              <div>
                <span className="font-bold uppercase">EXTRACTED CYCLES: </span>
                <span>
                  {currentEuler?.state.cycles.map((c) => c.join('-')).join('  |  ')}
                </span>
              </div>
              <div>
                <span className="font-bold uppercase">SPLICED CIRCUIT: </span>
                <span className="bg-[#E2A418] px-1.5 font-bold text-[#0A0A0A]">
                  {currentEuler?.state.splicedCircuit.join(' - ')}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-1.5 border border-[#0A0A0A] bg-[#FFFFFF] p-2.5 font-mono-code text-xs">
              <div>
                <span className="font-bold uppercase">VISITED ORDER: </span>
                <span className="font-bold text-[#C81010]">
                  {currentDfsBfs?.state.visited.join(' -> ') || '∅'}
                </span>
              </div>
              <div>
                <span className="font-bold uppercase">
                  {tab === 'dfs' ? 'CALL STACK: ' : 'FIFO QUEUE: '}
                </span>
                <span>[{currentDfsBfs?.state.frontier.join(', ')}]</span>
                <span className="ml-3 bg-[#E2A418] px-1 font-bold text-[#0A0A0A]">
                  COMPONENTS: {currentDfsBfs?.state.components.length ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6">
        {tab === 'dfs' && (
          <ExecutionStepper
            title="DEPTH-FIRST SEARCH"
            codeLines={DFS_CODE}
            steps={dfsSteps}
            stepIndex={stepIdx}
            onStepChange={setStepIdx}
            isAutoRunning={autoRun}
            onToggleAutoRun={() => setAutoRun((v) => !v)}
          />
        )}
        {tab === 'bfs' && (
          <ExecutionStepper
            title="BREADTH-FIRST SEARCH"
            codeLines={BFS_CODE}
            steps={bfsSteps}
            stepIndex={stepIdx}
            onStepChange={setStepIdx}
            isAutoRunning={autoRun}
            onToggleAutoRun={() => setAutoRun((v) => !v)}
          />
        )}
        {tab === 'euler' && (
          <ExecutionStepper
            title="EULER CIRCUIT SPLICING"
            codeLines={EULER_CODE}
            steps={eulerSteps}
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
