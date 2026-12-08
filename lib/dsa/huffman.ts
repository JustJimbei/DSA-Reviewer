import type { ExecutionStep } from './types';

export interface ThreadedNode {
  id: string;
  value: number;
  leftId: string | null;
  rightId: string | null;
  lThread: boolean;
  rThread: boolean;
}

export interface ThreadedTraceState {
  nodes: ThreadedNode[];
  currentId: string | null;
  visited: number[];
  usedThreadEdge: string | null;
}

export interface HuffmanNode {
  id: string;
  symbol: string | null;
  weight: number;
  left: HuffmanNode | null;
  right: HuffmanNode | null;
}

export interface HuffmanTraceState {
  forest: HuffmanNode[];
  mergedIds: [string, string] | null;
  newRootId: string | null;
  codeTable: Record<string, string>;
}

export const THREADED_INORDER_CODE = [
  'void threadedInOrder(Node* root) {',
  '  Node* curr = leftmost(root);',
  '  while (curr != nullptr) {',
  '    visit(curr->data);',
  '    if (curr->rThread == true)',
  '      curr = curr->right; // follow thread',
  '    else',
  '      curr = leftmost(curr->right);',
  '  }',
  '}',
];

export const HUFFMAN_BUILD_CODE = [
  'Node* buildHuffman(const std::vector<SymbolFreq>& F) {',
  '  auto Forest = createSingleNodeMinHeap(F);',
  '  while (Forest.size() > 1) {',
  '    Node* T1 = extractMin(Forest); // 0 branch',
  '    Node* T2 = extractMin(Forest); // 1 branch',
  '    Node* T = new Node(T1->weight + T2->weight, T1, T2);',
  '    Forest.push(T);',
  '  }',
  '  return Forest.top();',
  '}',
];

// Default slide tree from Threaded Binary Trees slides: 50, 40, 60, 30, 45, 65, 20
export function buildDefaultThreadedTree(): {
  nodes: ThreadedNode[];
  totalLinks: number;
  reclaimedNullLinks: number;
} {
  // Exact BST structure: 50 -> (40, 60); 40 -> (30, 45); 30 -> (20, null); 60 -> (null, 65)
  // In-order sequence: 20, 30, 40, 45, 50, 60, 65
  const nodes: ThreadedNode[] = [
    { id: 'n50', value: 50, leftId: 'n40', rightId: 'n60', lThread: false, rThread: false },
    { id: 'n40', value: 40, leftId: 'n30', rightId: 'n45', lThread: false, rThread: false },
    { id: 'n60', value: 60, leftId: 'n50', rightId: 'n65', lThread: true, rThread: false },
    { id: 'n30', value: 30, leftId: 'n20', rightId: 'n40', lThread: false, rThread: true },
    { id: 'n45', value: 45, leftId: 'n40', rightId: 'n50', lThread: true, rThread: true },
    { id: 'n20', value: 20, leftId: null, rightId: 'n30', lThread: true, rThread: true },
    { id: 'n65', value: 65, leftId: 'n60', rightId: null, lThread: true, rThread: true },
  ];
  const n = nodes.length;
  return {
    nodes,
    totalLinks: 2 * n,
    reclaimedNullLinks: n + 1,
  };
}

export function traceThreadedInOrder(): ExecutionStep<ThreadedTraceState>[] {
  const { nodes } = buildDefaultThreadedTree();
  const byId = new Map(nodes.map((n) => [n.id, n]));

  function leftmost(id: string | null): ThreadedNode | null {
    if (!id) return null;
    let curr = byId.get(id) ?? null;
    while (curr && !curr.lThread && curr.leftId) {
      curr = byId.get(curr.leftId) ?? null;
    }
    return curr;
  }

  const steps: ExecutionStep<ThreadedTraceState>[] = [];
  const visited: number[] = [];

  let curr = leftmost('n50');
  steps.push({
    line: 2,
    description: `Descend left child pointers without a stack to leftmost(50) = Node(${curr?.value}).`,
    memory: [
      { name: 'curr', value: curr ? String(curr.value) : 'NULL', changed: true },
      { name: 'StackSize', value: '0 (O(1) space)' },
    ],
    state: { nodes, currentId: curr?.id ?? null, visited: [], usedThreadEdge: null },
    activeNodes: curr ? [curr.id] : [],
  });

  while (curr) {
    visited.push(curr.value);
    steps.push({
      line: 4,
      description: `Visit curr (${curr.value}). Sequence: ${visited.join(' -> ')}.`,
      memory: [
        { name: 'curr', value: String(curr.value) },
        { name: 'rThread', value: String(curr.rThread) },
        { name: 'Visited', value: visited.join(' '), changed: true },
      ],
      state: { nodes, currentId: curr.id, visited: [...visited], usedThreadEdge: null },
      mutatedNodes: [curr.id],
      output: visited.join(' '),
    });

    if (curr.rThread) {
      const next = curr.rightId ? byId.get(curr.rightId) ?? null : null;
      const threadEdge = next ? `thread-${curr.id}-${next.id}` : null;
      steps.push({
        line: 6,
        description: next
          ? `rThread == true: jump directly via right thread ${curr.value} -> ${next.value}.`
          : `rThread == true and right == NULL: traversal complete.`,
        memory: [
          { name: 'curr', value: next ? String(next.value) : 'NULL', changed: true },
          { name: 'Via', value: 'RIGHT_THREAD', changed: true },
        ],
        state: {
          nodes,
          currentId: next?.id ?? null,
          visited: [...visited],
          usedThreadEdge: threadEdge,
        },
        activeNodes: next ? [next.id] : [],
        activeEdges: threadEdge ? [threadEdge] : [],
      });
      curr = next;
    } else {
      const next = leftmost(curr.rightId);
      steps.push({
        line: 8,
        description: `rThread == false: move to leftmost(curr->right) = ${next?.value}.`,
        memory: [
          { name: 'curr', value: next ? String(next.value) : 'NULL', changed: true },
          { name: 'Via', value: 'CHILD_PTR', changed: true },
        ],
        state: {
          nodes,
          currentId: next?.id ?? null,
          visited: [...visited],
          usedThreadEdge: null,
        },
        activeNodes: next ? [next.id] : [],
      });
      curr = next;
    }
  }

  return steps;
}

export interface SymbolFreq {
  symbol: string;
  weight: number;
}

export const SLIDE_HUFFMAN_DATASET: SymbolFreq[] = [
  { symbol: 'A', weight: 35 },
  { symbol: 'B', weight: 20 },
  { symbol: 'C', weight: 20 },
  { symbol: 'D', weight: 15 },
  { symbol: 'E', weight: 10 },
];

export const SLIDE_HUFFMAN_DATASET_2: SymbolFreq[] = [
  { symbol: 'E', weight: 29 },
  { symbol: 'P', weight: 12 },
  { symbol: 'T', weight: 8 },
  { symbol: 'N', weight: 7 },
  { symbol: 'I', weight: 5 },
  { symbol: 'S', weight: 4 },
];

export function extractHuffmanCodes(root: HuffmanNode | null): Record<string, string> {
  const table: Record<string, string> = {};
  if (!root) return table;
  function walk(node: HuffmanNode, prefix: string) {
    if (!node.left && !node.right && node.symbol !== null) {
      table[node.symbol] = prefix || '0';
      return;
    }
    if (node.left) walk(node.left, prefix + '0');
    if (node.right) walk(node.right, prefix + '1');
  }
  walk(root, '');
  return table;
}

export function traceHuffmanBuild(items: SymbolFreq[]): ExecutionStep<HuffmanTraceState>[] {
  const valid = items.filter((i) => i.symbol.trim().length > 0 && i.weight > 0);
  if (valid.length === 0) return [];

  let counter = 0;
  let forest: HuffmanNode[] = valid.map((item) => ({
    id: `h-${item.symbol}-${++counter}`,
    symbol: item.symbol,
    weight: item.weight,
    left: null,
    right: null,
  }));

  const sortForest = (arr: HuffmanNode[]) =>
    [...arr].sort((a, b) => a.weight - b.weight || (a.symbol ?? 'z').localeCompare(b.symbol ?? 'z'));

  forest = sortForest(forest);
  const steps: ExecutionStep<HuffmanTraceState>[] = [
    {
      line: 2,
      description: `Initialize forest of ${forest.length} single-node trees ordered by weight.`,
      memory: [
        { name: 'ForestSize', value: String(forest.length), changed: true },
        {
          name: 'Weights',
          value: forest.map((n) => `${n.symbol}:${n.weight}`).join(', '),
          changed: true,
        },
      ],
      state: {
        forest: forest.map((n) => ({ ...n })),
        mergedIds: null,
        newRootId: null,
        codeTable: {},
      },
    },
  ];

  while (forest.length > 1) {
    forest = sortForest(forest);
    const t1 = forest.shift()!;
    const t2 = forest.shift()!;

    steps.push({
      line: 5,
      description: `Extract two minimum-weight trees: T1(${t1.symbol ?? '*'} = ${t1.weight}) and T2(${
        t2.symbol ?? '*'
      } = ${t2.weight}).`,
      memory: [
        { name: 'T1', value: `${t1.symbol ?? '*'} (${t1.weight})`, changed: true },
        { name: 'T2', value: `${t2.symbol ?? '*'} (${t2.weight})`, changed: true },
      ],
      state: {
        forest: [t1, t2, ...forest],
        mergedIds: [t1.id, t2.id],
        newRootId: null,
        codeTable: {},
      },
      activeNodes: [t1.id, t2.id],
    });

    const combined: HuffmanNode = {
      id: `h-node-${++counter}`,
      symbol: null,
      weight: t1.weight + t2.weight,
      left: t1,
      right: t2,
    };
    forest.push(combined);
    forest = sortForest(forest);

    const partialCodes = forest.length === 1 ? extractHuffmanCodes(forest[0]) : {};
    steps.push({
      line: 7,
      description: `Merge into parent node weight ${combined.weight} (0 -> ${
        t1.symbol ?? t1.weight
      }, 1 -> ${t2.symbol ?? t2.weight}) and re-insert into forest.`,
      memory: [
        { name: 'MergedWeight', value: String(combined.weight), changed: true },
        { name: 'ForestSize', value: String(forest.length), changed: true },
      ],
      state: {
        forest: [...forest],
        mergedIds: null,
        newRootId: combined.id,
        codeTable: partialCodes,
      },
      mutatedNodes: [combined.id],
    });
  }

  const finalCodes = extractHuffmanCodes(forest[0]);
  steps.push({
    line: 9,
    description: `Single optimal Huffman tree complete! Zero code is a prefix of any other.`,
    memory: [
      { name: 'RootWeight', value: String(forest[0].weight) },
      {
        name: 'CodeCount',
        value: String(Object.keys(finalCodes).length),
        changed: true,
      },
    ],
    state: {
      forest: [...forest],
      mergedIds: null,
      newRootId: forest[0].id,
      codeTable: finalCodes,
    },
    activeNodes: [forest[0].id],
    output: Object.entries(finalCodes)
      .map(([k, v]) => `${k}=${v}`)
      .join(' '),
  });

  return steps;
}

export function encodeHuffmanString(
  codeTable: Record<string, string>,
  message: string
): { encoded: string; unknownChars: string[] } {
  let encoded = '';
  const unknown: string[] = [];
  for (const ch of message.toUpperCase()) {
    if (codeTable[ch]) {
      encoded += codeTable[ch];
    } else if (ch.trim() !== '') {
      unknown.push(ch);
    }
  }
  return { encoded, unknownChars: unknown };
}

export function decodeHuffmanBits(
  root: HuffmanNode | null,
  bits: string
): { decoded: string; remainder: string; pathLogs: string[] } {
  if (!root) return { decoded: '', remainder: bits, pathLogs: [] };
  let decoded = '';
  let curr = root;
  let currentPath = '';
  const pathLogs: string[] = [];

  for (const bit of bits) {
    if (bit !== '0' && bit !== '1') continue;
    currentPath += bit;
    curr = bit === '0' ? curr.left ?? curr : curr.right ?? curr;
    if (!curr.left && !curr.right && curr.symbol !== null) {
      decoded += curr.symbol;
      pathLogs.push(`${currentPath} -> ${curr.symbol}`);
      curr = root;
      currentPath = '';
    }
  }
  return { decoded, remainder: currentPath, pathLogs };
}

export function hasPrefixProperty(codes: string[]): boolean {
  for (let i = 0; i < codes.length; i++) {
    for (let j = 0; j < codes.length; j++) {
      if (i !== j && codes[j].startsWith(codes[i])) {
        return false;
      }
    }
  }
  return true;
}
