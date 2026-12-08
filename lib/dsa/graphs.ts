import type { ExecutionStep } from './types';

export interface GraphVertex {
  id: string;
  x: number; // normalized 0..100
  y: number; // normalized 0..100
}

export interface GraphEdge {
  u: string;
  v: string;
  weight?: number;
}

export interface GraphData {
  vertices: GraphVertex[];
  edges: GraphEdge[];
  directed: boolean;
  weighted: boolean;
}

export interface GraphTraversalState {
  visited: string[];
  frontier: string[]; // call stack for DFS or queue for BFS
  currentVertex: string | null;
  activeEdge: [string, string] | null;
  components: string[][];
}

export interface EulerTraceState {
  cycles: string[][];
  splicedCircuit: string[];
  usedEdges: string[];
  activeVertex: string | null;
}

// Slide Graph from Lecture 7A page 21/22 (5 vertices)
export const SLIDE_GRAPH_5: GraphData = {
  directed: false,
  weighted: false,
  vertices: [
    { id: '1', x: 16, y: 50 },
    { id: '2', x: 40, y: 18 },
    { id: '3', x: 84, y: 26 },
    { id: '4', x: 34, y: 82 },
    { id: '5', x: 70, y: 78 },
  ],
  edges: [
    { u: '1', v: '2', weight: 4 },
    { u: '1', v: '4', weight: 2 },
    { u: '2', v: '5', weight: 8 },
    { u: '4', v: '5', weight: 5 },
    { u: '3', v: '5', weight: 6 },
  ],
};

// Slide Disconnected Graph (Lecture 7A page 3 / 15) - clean 8-node subset representing two components
export const SLIDE_TRAVERSAL_GRAPH: GraphData = {
  directed: false,
  weighted: false,
  vertices: [
    { id: '1', x: 12, y: 42 },
    { id: '2', x: 28, y: 16 },
    { id: '3', x: 48, y: 22 },
    { id: '4', x: 22, y: 72 },
    { id: '5', x: 44, y: 56 },
    { id: '6', x: 56, y: 84 },
    { id: '7', x: 76, y: 24 },
    { id: '8', x: 88, y: 70 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '4' },
    { u: '2', v: '5' },
    { u: '3', v: '5' },
    { u: '4', v: '6' },
    { u: '5', v: '6' },
    { u: '7', v: '8' },
  ],
};

// Slide Euler Circuit Graph (Lecture 7B page 11): A-B-C-D-E bowtie
export const SLIDE_EULER_GRAPH: GraphData = {
  directed: false,
  weighted: false,
  vertices: [
    { id: 'A', x: 26, y: 18 },
    { id: 'B', x: 74, y: 18 },
    { id: 'C', x: 50, y: 50 },
    { id: 'D', x: 26, y: 82 },
    { id: 'E', x: 74, y: 82 },
  ],
  edges: [
    { u: 'A', v: 'B' },
    { u: 'B', v: 'C' },
    { u: 'A', v: 'C' },
    { u: 'C', v: 'D' },
    { u: 'D', v: 'E' },
    { u: 'C', v: 'E' },
  ],
};

export const DFS_CODE = [
  'void DFS(int v) {',
  '  visited[v] = true;',
  '  for (int w : adjList[v]) {',
  '    if (!visited[w])',
  '      DFS(w);',
  '  }',
  '}',
];

export const BFS_CODE = [
  'void BFS(int v) {',
  '  visited[v] = true; std::queue<int> Q; Q.push(v);',
  '  while (!Q.empty()) {',
  '    v = Q.front(); Q.pop();',
  '    for (int w : adjList[v]) {',
  '      if (!visited[w]) {',
  '        Q.push(w); visited[w] = true;',
  '      }',
  '    }',
  '  }',
  '}',
];

export const EULER_CODE = [
  'std::vector<char> findEulerCircuit(char v) {',
  '  auto path = cycleDFS(v); // walk unvisited edges back to v',
  '  while (hasUnvisitedEdgeIn(path)) {',
  '    auto subCycle = cycleDFS(w);',
  '    splice(path, w, subCycle); // replace w with subCycle',
  '  }',
  '  return path;',
  '}',
];

export function buildAdjacencyLists(graph: GraphData): Record<string, { to: string; weight?: number }[]> {
  const map: Record<string, { to: string; weight?: number }[]> = {};
  for (const v of graph.vertices) {
    map[v.id] = [];
  }
  for (const e of graph.edges) {
    map[e.u]?.push({ to: e.v, weight: e.weight });
    if (!graph.directed && e.u !== e.v) {
      map[e.v]?.push({ to: e.u, weight: e.weight });
    }
  }
  for (const k of Object.keys(map)) {
    map[k].sort((a, b) => a.to.localeCompare(b.to, undefined, { numeric: true }));
  }
  return map;
}

export function buildAdjacencyMatrix(graph: GraphData): number[][] {
  const n = graph.vertices.length;
  const idxMap = new Map(graph.vertices.map((v, i) => [v.id, i]));
  const mat = Array.from({ length: n }, () => Array(n).fill(0));
  for (const e of graph.edges) {
    const i = idxMap.get(e.u);
    const j = idxMap.get(e.v);
    if (i === undefined || j === undefined) continue;
    const val = graph.weighted ? e.weight ?? 1 : 1;
    mat[i][j] = val;
    if (!graph.directed) {
      mat[j][i] = val;
    }
  }
  return mat;
}

export function computeGraphMetrics(graph: GraphData) {
  const n = graph.vertices.length;
  const e = graph.edges.length;
  const lists = buildAdjacencyLists(graph);

  const degrees = graph.vertices.map((v) => {
    const outDeg = lists[v.id].length;
    const inDeg = graph.directed
      ? graph.edges.filter((edge) => edge.v === v.id).length
      : outDeg;
    return {
      id: v.id,
      degree: outDeg,
      inDegree: inDeg,
      outDegree: outDeg,
    };
  });

  const sumDegrees = degrees.reduce((acc, d) => acc + d.degree, 0);
  const sumIn = degrees.reduce((acc, d) => acc + d.inDegree, 0);
  const sumOut = degrees.reduce((acc, d) => acc + d.outDegree, 0);
  const maxEdges = graph.directed ? n * (n - 1) : (n * (n - 1)) / 2;

  // Bipartite check via BFS 2-coloring (treating edges as undirected)
  const color = new Map<string, number>();
  let isBipartite = true;
  const undir = buildAdjacencyLists({ ...graph, directed: false });
  for (const v of graph.vertices) {
    if (color.has(v.id)) continue;
    color.set(v.id, 0);
    const q = [v.id];
    while (q.length > 0 && isBipartite) {
      const curr = q.shift()!;
      for (const nb of undir[curr]) {
        if (!color.has(nb.to)) {
          color.set(nb.to, 1 - color.get(curr)!);
          q.push(nb.to);
        } else if (color.get(nb.to) === color.get(curr)) {
          isBipartite = false;
          break;
        }
      }
    }
  }

  return {
    vertexCount: n,
    edgeCount: e,
    maxEdges,
    sumDegrees,
    sumIn,
    sumOut,
    chainNodesCount: graph.directed ? e : 2 * e,
    matrixCells: n * n,
    isBipartite,
    degrees,
  };
}

export function traceGraphDFS(
  graph: GraphData,
  startId: string,
  traverseAllComponents = true
): ExecutionStep<GraphTraversalState>[] {
  const adj = buildAdjacencyLists(graph);
  const visited = new Set<string>();
  const visitedOrder: string[] = [];
  const stack: string[] = [];
  const components: string[][] = [];
  const steps: ExecutionStep<GraphTraversalState>[] = [];

  function dfs(v: string, comp: string[], fromVertex: string | null) {
    visited.add(v);
    visitedOrder.push(v);
    comp.push(v);
    stack.push(v);

    steps.push({
      line: 2,
      description: `Mark vertex ${v} as VISITED. Order: ${visitedOrder.join(' -> ')}.`,
      memory: [
        { name: 'v', value: v, changed: true },
        { name: 'CallStack', value: `[${stack.join(' > ')}]`, changed: true },
        { name: 'Visited', value: visitedOrder.join(' '), changed: true },
      ],
      state: {
        visited: [...visitedOrder],
        frontier: [...stack],
        currentVertex: v,
        activeEdge: fromVertex ? [fromVertex, v] : null,
        components: components.map((c) => [...c]),
      },
      mutatedNodes: [v],
      activeEdges: fromVertex ? [`edge-${fromVertex}-${v}`, `edge-${v}-${fromVertex}`] : [],
      output: visitedOrder.join(' '),
    });

    for (const nb of adj[v] ?? []) {
      const w = nb.to;
      steps.push({
        line: 4,
        description: `Inspect neighbor ${w} of ${v}: ${
          visited.has(w) ? 'already VISITED (skip)' : 'NOT_VISITED -> recurse DFS(' + w + ')'
        }.`,
        memory: [
          { name: 'v', value: v },
          { name: 'w', value: w, changed: true },
          { name: 'w.mark', value: visited.has(w) ? 'VISITED' : 'NOT_VISITED' },
        ],
        state: {
          visited: [...visitedOrder],
          frontier: [...stack],
          currentVertex: v,
          activeEdge: [v, w],
          components: components.map((c) => [...c]),
        },
        activeNodes: [v, w],
        activeEdges: [`edge-${v}-${w}`, `edge-${w}-${v}`],
      });

      if (!visited.has(w)) {
        dfs(w, comp, v);
      }
    }

    stack.pop();
  }

  const order = [startId, ...graph.vertices.map((v) => v.id).filter((id) => id !== startId)];
  for (const vId of order) {
    if (!visited.has(vId)) {
      if (!traverseAllComponents && vId !== startId) break;
      const comp: string[] = [];
      components.push(comp);
      dfs(vId, comp, null);
    }
  }

  return steps;
}

export function traceGraphBFS(
  graph: GraphData,
  startId: string,
  traverseAllComponents = true
): ExecutionStep<GraphTraversalState>[] {
  const adj = buildAdjacencyLists(graph);
  const visited = new Set<string>();
  const visitedOrder: string[] = [];
  const components: string[][] = [];
  const steps: ExecutionStep<GraphTraversalState>[] = [];

  const order = [startId, ...graph.vertices.map((v) => v.id).filter((id) => id !== startId)];
  for (const seed of order) {
    if (visited.has(seed)) continue;
    if (!traverseAllComponents && seed !== startId) break;

    const comp: string[] = [];
    components.push(comp);
    const queue: string[] = [seed];
    visited.add(seed);
    visitedOrder.push(seed);
    comp.push(seed);

    steps.push({
      line: 2,
      description: `Mark seed ${seed} VISITED and enqueue into FIFO queue Q.`,
      memory: [
        { name: 'v', value: seed, changed: true },
        { name: 'Q', value: `[${queue.join(', ')}]`, changed: true },
        { name: 'Visited', value: visitedOrder.join(' '), changed: true },
      ],
      state: {
        visited: [...visitedOrder],
        frontier: [...queue],
        currentVertex: seed,
        activeEdge: null,
        components: components.map((c) => [...c]),
      },
      mutatedNodes: [seed],
      output: visitedOrder.join(' '),
    });

    while (queue.length > 0) {
      const v = queue.shift()!;
      steps.push({
        line: 4,
        description: `Dequeue v = ${v} from front of Q.`,
        memory: [
          { name: 'v', value: v, changed: true },
          { name: 'Q', value: `[${queue.join(', ')}]`, changed: true },
        ],
        state: {
          visited: [...visitedOrder],
          frontier: [...queue],
          currentVertex: v,
          activeEdge: null,
          components: components.map((c) => [...c]),
        },
        activeNodes: [v],
      });

      for (const nb of adj[v] ?? []) {
        const w = nb.to;
        if (!visited.has(w)) {
          visited.add(w);
          visitedOrder.push(w);
          comp.push(w);
          queue.push(w);
          steps.push({
            line: 7,
            description: `Neighbor ${w} is NOT_VISITED -> enqueue ${w} and mark VISITED.`,
            memory: [
              { name: 'w', value: w, changed: true },
              { name: 'Q', value: `[${queue.join(', ')}]`, changed: true },
              { name: 'Visited', value: visitedOrder.join(' '), changed: true },
            ],
            state: {
              visited: [...visitedOrder],
              frontier: [...queue],
              currentVertex: v,
              activeEdge: [v, w],
              components: components.map((c) => [...c]),
            },
            activeNodes: [v],
            mutatedNodes: [w],
            activeEdges: [`edge-${v}-${w}`, `edge-${w}-${v}`],
            output: visitedOrder.join(' '),
          });
        }
      }
    }
  }

  return steps;
}

export function traceEulerCircuit(
  graph: GraphData = SLIDE_EULER_GRAPH,
  startId = 'A'
): ExecutionStep<EulerTraceState>[] {
  const edgeKey = (a: string, b: string) => [a, b].sort().join('--');
  const used = new Set<string>();
  const adj = buildAdjacencyLists(graph);

  // Slide preference for A-C-B-A first on default graph so learner sees exact textbook trace:
  const preferredOrder = (u: string, list: { to: string }[]) => {
    if (graph === SLIDE_EULER_GRAPH && u === 'A') {
      return [...list].sort((x, y) => (x.to === 'C' ? -1 : y.to === 'C' ? 1 : 0));
    }
    return list;
  };

  function walkCycle(start: string): string[] {
    const cycle = [start];
    let curr = start;
    while (true) {
      const neighbors = preferredOrder(curr, adj[curr] ?? []);
      const next = neighbors.find((nb) => !used.has(edgeKey(curr, nb.to)));
      if (!next) break;
      used.add(edgeKey(curr, next.to));
      curr = next.to;
      cycle.push(curr);
      if (curr === start) break;
    }
    return cycle;
  }

  const steps: ExecutionStep<EulerTraceState>[] = [];
  let path = walkCycle(startId);
  const cycles = [path];

  steps.push({
    line: 2,
    description: `First DFS cycle from ${startId} returns to ${startId}: ${path.join(' - ')}.`,
    memory: [
      { name: 'Start', value: startId },
      { name: 'Cycle 1', value: path.join('-'), changed: true },
      { name: 'EdgesUsed', value: `${used.size}/${graph.edges.length}` },
    ],
    state: {
      cycles: [...cycles],
      splicedCircuit: [...path],
      usedEdges: Array.from(used),
      activeVertex: startId,
    },
    activeNodes: path,
    activeEdges: path.slice(0, -1).map((v, i) => `edge-${v}-${path[i + 1]}`),
    output: path.join(' - '),
  });

  while (true) {
    const spliceIdx = path.findIndex((v) =>
      (adj[v] ?? []).some((nb) => !used.has(edgeKey(v, nb.to)))
    );
    if (spliceIdx === -1) break;

    const w = path[spliceIdx];
    const subCycle = walkCycle(w);
    cycles.push(subCycle);

    steps.push({
      line: 4,
      description: `Vertex ${w} has unvisited adjacent edges. Run cycleDFS(${w}) -> ${subCycle.join(' - ')}.`,
      memory: [
        { name: 'w', value: w, changed: true },
        { name: 'SubCycle', value: subCycle.join('-'), changed: true },
        { name: 'EdgesUsed', value: `${used.size}/${graph.edges.length}` },
      ],
      state: {
        cycles: [...cycles],
        splicedCircuit: [...path],
        usedEdges: Array.from(used),
        activeVertex: w,
      },
      mutatedNodes: [w],
      activeEdges: subCycle.slice(0, -1).map((v, i) => `edge-${v}-${subCycle[i + 1]}`),
    });

    path = [...path.slice(0, spliceIdx), ...subCycle, ...path.slice(spliceIdx + 1)];
    steps.push({
      line: 5,
      description: `Splice sub-cycle at ${w}: replace ${w} with ${subCycle.join('-')} -> ${path.join(' - ')}.`,
      memory: [
        { name: 'SpliceAt', value: w },
        { name: 'Circuit', value: path.join('-'), changed: true },
      ],
      state: {
        cycles: [...cycles],
        splicedCircuit: [...path],
        usedEdges: Array.from(used),
        activeVertex: w,
      },
      activeNodes: path,
      output: path.join(' - '),
    });
  }

  steps.push({
    line: 7,
    description: `Euler circuit complete (${used.size}/${graph.edges.length} edges traversed once): ${path.join(' - ')}.`,
    memory: [
      { name: 'FinalCircuit', value: path.join('-'), changed: true },
      { name: 'EdgeCoverage', value: `${used.size}/${graph.edges.length}` },
    ],
    state: {
      cycles: [...cycles],
      splicedCircuit: [...path],
      usedEdges: Array.from(used),
      activeVertex: startId,
    },
    activeNodes: path,
    output: path.join(' - '),
  });

  return steps;
}
