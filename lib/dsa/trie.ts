import type { ExecutionStep } from './types';

export interface TrieEdge {
  label: string;
  targetId: string;
}

export interface VisualTrieNode {
  id: string;
  isTerminal: boolean;
  leafWord?: string;
  edges: TrieEdge[];
}

export interface TrieTraceState {
  mode: 'non-compact' | 'compact' | 'patricia';
  words: string[];
  nodes: Record<string, VisualTrieNode>;
  rootId: string;
  query: string;
  matchedWords: string[];
  foundExact: boolean | null;
}

export const DEFAULT_TRIE_WORDS = ['BIG', 'BIGGER', 'BILL', 'GOOD', 'GOSH'];

export const TRIE_FIND_CODE = [
  'bool Find(TrieNode* root, const std::string& k) {',
  '  TrieNode* curr = root;',
  '  for (char c : k) {',
  '    if (curr->child[c] == nullptr) return false;',
  '    curr = curr->child[c];',
  '  }',
  '  return curr->child["$"] != nullptr;',
  '}',
];

export const TRIE_INSERT_CODE = [
  'void Insert(TrieNode* root, const std::string& k) {',
  '  TrieNode* curr = root;',
  '  for (char c : k) {',
  '    if (curr->child[c] == nullptr)',
  '      curr->child[c] = new TrieNode();',
  '    curr = curr->child[c];',
  '  }',
  '  curr->child["$"] = new Leaf(k + "$");',
  '}',
];

interface RawNode {
  id: string;
  children: Map<string, RawNode>;
  isEnd: boolean;
}

function buildRawTrie(words: string[]): { root: RawNode; nodeCount: number } {
  let idCounter = 0;
  const makeNode = (): RawNode => ({
    id: `t-${idCounter++}`,
    children: new Map(),
    isEnd: false,
  });

  const root = makeNode();
  for (const raw of words) {
    const word = raw.trim().toUpperCase();
    if (!word) continue;
    let curr = root;
    for (const ch of word) {
      if (!curr.children.has(ch)) {
        curr.children.set(ch, makeNode());
      }
      curr = curr.children.get(ch)!;
    }
    if (!curr.children.has('$')) {
      const leaf = makeNode();
      leaf.isEnd = true;
      curr.children.set('$', leaf);
    }
  }
  return { root, nodeCount: idCounter };
}

export function buildTrieStructure(
  words: string[],
  mode: 'non-compact' | 'compact' | 'patricia'
): { nodes: Record<string, VisualTrieNode>; rootId: string } {
  const cleanWords = Array.from(
    new Set(words.map((w) => w.trim().toUpperCase()).filter((w) => w.length > 0))
  );
  const { root } = buildRawTrie(cleanWords);
  const nodes: Record<string, VisualTrieNode> = {};

  function countLeavesInSubtree(n: RawNode): { count: number; singleWord: string } {
    if (n.isEnd && n.children.size === 0) return { count: 1, singleWord: '' };
    let count = 0;
    let word = '';
    for (const [ch, child] of n.children.entries()) {
      const sub = countLeavesInSubtree(child);
      count += sub.count;
      if (sub.count === 1) {
        word = ch === '$' ? '$' : ch + sub.singleWord;
      }
    }
    return { count, singleWord: word };
  }

  function buildVisual(raw: RawNode, prefixSoFar: string): VisualTrieNode {
    const sortedKeys = Array.from(raw.children.keys()).sort((a, b) => {
      if (a === '$') return -1;
      if (b === '$') return 1;
      return a.localeCompare(b);
    });

    const edges: TrieEdge[] = [];
    for (const key of sortedKeys) {
      let child = raw.children.get(key)!;
      let edgeLabel = key;

      if (key === '$') {
        const leafNode: VisualTrieNode = {
          id: child.id,
          isTerminal: true,
          leafWord: `${prefixSoFar}$`,
          edges: [],
        };
        nodes[leafNode.id] = leafNode;
        edges.push({ label: '$', targetId: leafNode.id });
        continue;
      }

      if (mode === 'compact') {
        const sub = countLeavesInSubtree(child);
        if (sub.count === 1) {
          const leafWord = `${prefixSoFar}${key}${sub.singleWord}`;
          const leafNode: VisualTrieNode = {
            id: child.id,
            isTerminal: true,
            leafWord,
            edges: [],
          };
          nodes[leafNode.id] = leafNode;
          edges.push({ label: key, targetId: leafNode.id });
          continue;
        }
      } else if (mode === 'patricia') {
        // First check if this branch has a single leaf -> collapse directly to leaf
        const sub = countLeavesInSubtree(child);
        if (sub.count === 1) {
          const leafWord = `${prefixSoFar}${key}${sub.singleWord}`;
          const leafNode: VisualTrieNode = {
            id: child.id,
            isTerminal: true,
            leafWord,
            edges: [],
          };
          nodes[leafNode.id] = leafNode;
          edges.push({ label: key, targetId: leafNode.id });
          continue;
        }
        // Collapse internal unary chains (single non-$ child)
        while (child.children.size === 1) {
          const [nextKey, nextChild] = Array.from(child.children.entries())[0];
          if (nextKey === '$') break;
          edgeLabel += nextKey;
          child = nextChild;
        }
      }

      const childVisual = buildVisual(child, prefixSoFar + edgeLabel);
      edges.push({ label: edgeLabel, targetId: childVisual.id });
    }

    const vNode: VisualTrieNode = {
      id: raw.id,
      isTerminal: raw.isEnd,
      edges,
    };
    nodes[vNode.id] = vNode;
    return vNode;
  }

  buildVisual(root, '');
  return { nodes, rootId: root.id };
}

export function findPrefixMatches(words: string[], prefix: string): string[] {
  const upper = prefix.trim().toUpperCase();
  if (!upper) return [...words];
  return words.filter((w) => w.toUpperCase().startsWith(upper));
}

export function computeStorageComparison(words: string[], alphabetSize = 26) {
  const { nodeCount } = buildRawTrie(words);
  const arrayPointerCells = nodeCount * (alphabetSize + 1);
  // Each node in de la Briandais has 1 char + 2 pointers (firstChild, nextSibling)
  const linkedNodesCount = Math.max(0, nodeCount - 1);
  return {
    nonCompactNodes: nodeCount,
    arraySlotsPerNode: alphabetSize + 1,
    totalArrayPointerCells: arrayPointerCells,
    deLaBriandaisNodes: linkedNodesCount,
    deLaBriandaisPointers: linkedNodesCount * 2,
  };
}

export function traceTrieFind(
  words: string[],
  queryRaw: string,
  mode: 'non-compact' | 'compact' | 'patricia' = 'non-compact'
): ExecutionStep<TrieTraceState>[] {
  const query = queryRaw.trim().toUpperCase();
  const { nodes, rootId } = buildTrieStructure(words, 'non-compact');
  const displayStruct = buildTrieStructure(words, mode);

  const steps: ExecutionStep<TrieTraceState>[] = [
    {
      line: 2,
      description: `Begin FIND("${query}") at trie root node.`,
      memory: [
        { name: 'curr', value: rootId, changed: true },
        { name: 'k', value: `"${query}"` },
      ],
      state: {
        mode,
        words,
        nodes: displayStruct.nodes,
        rootId: displayStruct.rootId,
        query,
        matchedWords: findPrefixMatches(words, query),
        foundExact: null,
      },
      activeNodes: [rootId],
    },
  ];

  let curr = nodes[rootId];
  let activePath = [rootId];
  let prefixBuilt = '';

  for (let i = 0; i < query.length; i++) {
    const ch = query[i];
    const edge = curr.edges.find((e) => e.label === ch);
    if (!edge) {
      steps.push({
        line: 4,
        description: `Character '${ch}' missing from current node's children. "${query}" is NOT in trie.`,
        memory: [
          { name: 'c', value: `'${ch}'`, changed: true },
          { name: 'prefix', value: `"${prefixBuilt}"` },
          { name: 'Return', value: 'false', changed: true },
        ],
        state: {
          mode,
          words,
          nodes: displayStruct.nodes,
          rootId: displayStruct.rootId,
          query,
          matchedWords: [],
          foundExact: false,
        },
        activeNodes: [...activePath],
        output: `FIND("${query}") -> false`,
      });
      return steps;
    }

    prefixBuilt += ch;
    curr = nodes[edge.targetId];
    activePath.push(curr.id);

    steps.push({
      line: 5,
      description: `Follow edge '${ch}' -> prefix "${prefixBuilt}".`,
      memory: [
        { name: 'c', value: `'${ch}'`, changed: true },
        { name: 'prefix', value: `"${prefixBuilt}"`, changed: true },
        { name: 'curr', value: curr.id },
      ],
      state: {
        mode,
        words,
        nodes: displayStruct.nodes,
        rootId: displayStruct.rootId,
        query,
        matchedWords: findPrefixMatches(words, prefixBuilt),
        foundExact: null,
      },
      activeNodes: [...activePath],
      mutatedNodes: [curr.id],
    });
  }

  const termEdge = curr.edges.find((e) => e.label === '$');
  const found = Boolean(termEdge);
  steps.push({
    line: 7,
    description: found
      ? `Terminal symbol '$' found at "${query}". Exact match confirmed!`
      : `No terminal '$' edge at "${query}" — it is a prefix only, not a full stored key.`,
    memory: [
      { name: "child['$']", value: found ? 'LEAF' : 'NULL', changed: true },
      { name: 'Return', value: String(found), changed: true },
    ],
    state: {
      mode,
      words,
      nodes: displayStruct.nodes,
      rootId: displayStruct.rootId,
      query,
      matchedWords: findPrefixMatches(words, query),
      foundExact: found,
    },
    activeNodes: termEdge ? [...activePath, termEdge.targetId] : [...activePath],
    mutatedNodes: termEdge ? [termEdge.targetId] : [],
    output: `FIND("${query}") -> ${found}`,
  });

  return steps;
}
