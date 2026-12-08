'use client';

import { useMemo, useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  SLIDE_GRAPH_5,
  buildAdjacencyLists,
  buildAdjacencyMatrix,
  computeGraphMetrics,
  type GraphData,
} from '@/lib/dsa/graphs';
import type { ExecutionStep } from '@/lib/dsa/types';

type RepMode = 'matrix' | 'linked' | 'array-list';

const GRAPH_REP_CODE = [
  'auto inspectVertex(int u, const vector<vector<int>>& matrix, const vector<vector<int>>& adjList) {',
  '  // Matrix degree scan takes O(n)',
  '  const vector<int>& row = matrix[u];',
  '  // Linked / Array adjacency list scans deg(u)',
  '  const vector<int>& neighbors = adjList[u];',
  '  return make_pair(row, neighbors);',
  '}',
];

export default function Module07GraphModelStudio() {
  const [directed, setDirected] = useState(false);
  const [weighted, setWeighted] = useState(false);
  const [repMode, setRepMode] = useState<RepMode>('matrix');
  const [selectedVertex, setSelectedVertex] = useState('5');
  const [customEdges, setCustomEdges] = useState(SLIDE_GRAPH_5.edges);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const graph: GraphData = useMemo(
    () => ({
      vertices: SLIDE_GRAPH_5.vertices,
      edges: customEdges,
      directed,
      weighted,
    }),
    [customEdges, directed, weighted]
  );

  const matrix = useMemo(() => buildAdjacencyMatrix(graph), [graph]);
  const adjLists = useMemo(() => buildAdjacencyLists(graph), [graph]);
  const metrics = useMemo(() => computeGraphMetrics(graph), [graph]);

  const toggleEdge = (u: string, v: string) => {
    if (u === v) return;
    setCustomEdges((prev) => {
      const idx = prev.findIndex((e) =>
        directed ? e.u === u && e.v === v : (e.u === u && e.v === v) || (e.u === v && e.v === u)
      );
      if (idx >= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      return [...prev, { u, v, weight: (Number(u) + Number(v)) % 9 + 1 }];
    });
  };

  const steps: ExecutionStep<{ vertex: string }>[] = useMemo(() => {
    const vIdx = graph.vertices.findIndex((v) => v.id === selectedVertex);
    const row = vIdx >= 0 ? matrix[vIdx] : [];
    const nbs = adjLists[selectedVertex] ?? [];
    const degInfo = metrics.degrees.find((d) => d.id === selectedVertex);
    return [
      {
        line: 1,
        description: `Inspect vertex ${selectedVertex} across Adjacency Matrix and Adjacency List.`,
        memory: [
          { name: 'u', value: selectedVertex, changed: true },
          { name: 'Mode', value: directed ? 'DIGRAPH' : 'UNDIRECTED' },
        ],
        state: { vertex: selectedVertex },
      },
      {
        line: 3,
        description: `Read Matrix row ${selectedVertex}: [${row.join(', ')}] (requires O(n) = ${metrics.vertexCount} checks).`,
        memory: [
          { name: `matrix[${selectedVertex}]`, value: `[${row.join(' ')}]`, changed: true },
          { name: 'MatrixSpace', value: `${metrics.matrixCells} cells` },
        ],
        state: { vertex: selectedVertex },
      },
      {
        line: 5,
        description: `Traverse aList[${selectedVertex}] = (${nbs.map((x) => (weighted ? `${x.to}:${x.weight}` : x.to)).join(', ') || '∅'}).`,
        memory: [
          { name: `deg(${selectedVertex})`, value: String(degInfo?.degree ?? 0), changed: true },
          {
            name: directed ? 'In / Out' : 'SumDegrees',
            value: directed
              ? `${degInfo?.inDegree ?? 0} / ${degInfo?.outDegree ?? 0}`
              : `${metrics.sumDegrees} (= 2e)`,
            changed: true,
          },
        ],
        state: { vertex: selectedVertex },
        output: `aList[${selectedVertex}] len = ${nbs.length}`,
      },
    ];
  }, [graph.vertices, selectedVertex, matrix, adjLists, metrics, directed, weighted]);

  const vMap = useMemo(
    () => new Map(graph.vertices.map((v) => [v.id, v])),
    [graph.vertices]
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // GRAPH REPRESENTATIONS
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] tabular-nums">
            |V|={metrics.vertexCount} |E|={metrics.edgeCount} (MAX {metrics.maxEdges})
          </span>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#D6D6D6] p-2.5">
          <button
            type="button"
            onClick={() => setDirected((d) => !d)}
            className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              directed ? 'bg-[#C81010] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
            }`}
          >
            {directed ? '[ DIGRAPH ]' : '[ UNDIRECTED ]'}
          </button>
          <button
            type="button"
            onClick={() => setWeighted((w) => !w)}
            className={`border border-[#0A0A0A] px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer ${
              weighted ? 'bg-[#E2A418] text-[#0A0A0A]' : 'bg-[#FFFFFF]'
            }`}
          >
            {weighted ? '[ WEIGHTED ]' : '[ UNWEIGHTED ]'}
          </button>
          <button
            type="button"
            onClick={() => setCustomEdges(SLIDE_GRAPH_5.edges)}
            className="btn-snap ml-auto px-2.5 py-1 font-mono-code text-[11px] font-bold uppercase cursor-pointer"
          >
            [ RESET EDGES ]
          </button>
        </div>

        <div
          className="flex flex-1 flex-col justify-between bg-[#F4F4F4] p-4 space-y-3"
          data-testid="visualizer-stage-07"
        >
          {/* Graph SVG + Clickable Vertex Selector */}
          <svg viewBox="0 0 320 170" className="w-full h-auto border border-[#0A0A0A] bg-[#FFFFFF]">
            <defs>
              <marker id="arrow-head" viewBox="0 0 10 10" refX="16" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#C81010" />
              </marker>
            </defs>
            {graph.edges.map((e, i) => {
              const u = vMap.get(e.u);
              const v = vMap.get(e.v);
              if (!u || !v) return null;
              const x1 = u.x * 3.0 + 10;
              const y1 = u.y * 1.5 + 10;
              const x2 = v.x * 3.0 + 10;
              const y2 = v.y * 1.5 + 10;
              const isTouch = e.u === selectedVertex || e.v === selectedVertex;
              return (
                <g key={`${e.u}-${e.v}-${i}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isTouch ? '#C81010' : '#0A0A0A'}
                    strokeWidth={isTouch ? '2.2' : '1.4'}
                    markerEnd={directed ? 'url(#arrow-head)' : undefined}
                  />
                  {weighted && (
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 - 4}
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill="#C81010"
                    >
                      {e.weight ?? 1}
                    </text>
                  )}
                </g>
              );
            })}

            {graph.vertices.map((v) => {
              const x = v.x * 3.0 + 10;
              const y = v.y * 1.5 + 10;
              const isSel = v.id === selectedVertex;
              return (
                <g
                  key={v.id}
                  onClick={() => setSelectedVertex(v.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x - 13}
                    y={y - 12}
                    width="26"
                    height="24"
                    fill={isSel ? '#E2A418' : '#FFFFFF'}
                    stroke="#0A0A0A"
                    strokeWidth="1.8"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                    fill="#0A0A0A"
                  >
                    {v.id}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Representation Switcher */}
          <div className="border border-[#0A0A0A] bg-[#FFFFFF]">
            <div className="flex border-b border-[#0A0A0A] bg-[#D6D6D6]">
              {(
                [
                  { id: 'matrix', label: 'ADJ MATRIX (CLICK TO TOGGLE EDGE)' },
                  { id: 'linked', label: 'LINKED ADJ LISTS' },
                  { id: 'array-list', label: 'ARRAY ADJ LISTS' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRepMode(m.id)}
                  className={`border-r border-[#0A0A0A] px-2.5 py-1.5 font-mono-code text-[10px] font-bold uppercase cursor-pointer ${
                    repMode === m.id ? 'bg-[#0A0A0A] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="p-2.5 font-mono-code text-xs tabular-nums">
              {repMode === 'matrix' && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center">
                    <thead>
                      <tr>
                        <th className="border border-[#0A0A0A] bg-[#D6D6D6] p-1">v</th>
                        {graph.vertices.map((v) => (
                          <th key={v.id} className="border border-[#0A0A0A] bg-[#D6D6D6] p-1">
                            {v.id}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {graph.vertices.map((rowV, i) => (
                        <tr key={rowV.id}>
                          <td className="border border-[#0A0A0A] bg-[#D6D6D6] p-1 font-bold">
                            {rowV.id}
                          </td>
                          {graph.vertices.map((colV, j) => {
                            const val = matrix[i][j];
                            return (
                              <td
                                key={colV.id}
                                className="border border-[#0A0A0A] p-0"
                              >
                                <button
                                  type="button"
                                  disabled={i === j}
                                  onClick={() => toggleEdge(rowV.id, colV.id)}
                                  className={`w-full py-1 font-bold cursor-pointer disabled:cursor-not-allowed ${
                                    val > 0 ? 'bg-[#C81010] text-[#FFFFFF]' : 'bg-[#FFFFFF]'
                                  }`}
                                >
                                  {val}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {(repMode === 'linked' || repMode === 'array-list') && (
                <div className="space-y-1.5">
                  {graph.vertices.map((v) => {
                    const list = adjLists[v.id] ?? [];
                    return (
                      <div key={v.id} className="flex items-center gap-2">
                        <span className="w-16 shrink-0 border border-[#0A0A0A] bg-[#0A0A0A] px-1.5 py-0.5 text-center font-bold text-[#FFFFFF]">
                          aList[{v.id}]
                        </span>
                        {repMode === 'linked' ? (
                          <div className="flex flex-wrap items-center gap-1">
                            {list.length === 0 ? (
                              <span className="text-[#0A0A0A]/60">NULL</span>
                            ) : (
                              list.map((nb, idx) => (
                                <span key={idx} className="inline-flex items-center gap-1">
                                  <span className="border border-[#0A0A0A] bg-[#E2A418] px-1.5 py-0.5 font-bold">
                                    {weighted ? `${nb.to}:${nb.weight}` : nb.to}
                                  </span>
                                  <span>-&gt;</span>
                                </span>
                              ))
                            )}
                            {list.length > 0 && <span className="text-[10px]">NULL</span>}
                          </div>
                        ) : (
                          <div className="flex border border-[#0A0A0A]">
                            {list.length === 0 ? (
                              <span className="px-2 py-0.5 text-[#0A0A0A]/60">[ ]</span>
                            ) : (
                              list.map((nb, idx) => (
                                <span
                                  key={idx}
                                  className="border-r border-[#0A0A0A] last:border-r-0 bg-[#D6D6D6] px-2 py-0.5 font-bold"
                                >
                                  {weighted ? `${nb.to}:${nb.weight}` : nb.to}
                                </span>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div className="pt-1 text-[11px]">
                    CHAIN NODES = <strong>{metrics.chainNodesCount}</strong> (
                    {directed ? 'e for digraph' : '2e for undirected'}) // BIPARTITE:{' '}
                    <strong>{metrics.isBipartite ? 'YES' : 'NO'}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <ExecutionStepper
          title={`VERTEX ${selectedVertex} LOOKUP`}
          codeLines={GRAPH_REP_CODE}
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
