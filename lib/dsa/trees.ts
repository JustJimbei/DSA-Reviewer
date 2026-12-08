import type { ExecutionStep } from './types';

export interface BinaryTreeNodeData {
  id: string;
  label: string;
  arrayIndex: number; // 1-indexed
  left?: BinaryTreeNodeData | null;
  right?: BinaryTreeNodeData | null;
}

export interface TraversalTraceState {
  visited: string[];
  currentNodeId: string | null;
  queue: string[];
  callStack: string[];
  mode: 'preorder' | 'inorder' | 'postorder' | 'levelorder';
}

export const DEFAULT_BINARY_TREE: BinaryTreeNodeData = {
  id: 'A',
  label: 'A',
  arrayIndex: 1,
  left: {
    id: 'B',
    label: 'B',
    arrayIndex: 2,
    left: {
      id: 'D',
      label: 'D',
      arrayIndex: 4,
      left: { id: 'G', label: 'G', arrayIndex: 8, left: null, right: null },
      right: { id: 'H', label: 'H', arrayIndex: 9, left: null, right: null },
    },
    right: {
      id: 'E',
      label: 'E',
      arrayIndex: 5,
      left: null,
      right: { id: 'I', label: 'I', arrayIndex: 11, left: null, right: null },
    },
  },
  right: {
    id: 'C',
    label: 'C',
    arrayIndex: 3,
    left: {
      id: 'F',
      label: 'F',
      arrayIndex: 6,
      left: null,
      right: { id: 'J', label: 'J', arrayIndex: 13, left: null, right: null },
    },
    right: null,
  },
};

// Slide Expression Tree: ((a + b) * (c - d)) / (e + f)
export const SLIDE_EXPRESSION_TREE: BinaryTreeNodeData = {
  id: 'div',
  label: '/',
  arrayIndex: 1,
  left: {
    id: 'mul',
    label: '*',
    arrayIndex: 2,
    left: {
      id: 'add1',
      label: '+',
      arrayIndex: 4,
      left: { id: 'a', label: 'a', arrayIndex: 8 },
      right: { id: 'b', label: 'b', arrayIndex: 9 },
    },
    right: {
      id: 'sub1',
      label: '-',
      arrayIndex: 5,
      left: { id: 'c', label: 'c', arrayIndex: 10 },
      right: { id: 'd', label: 'd', arrayIndex: 11 },
    },
  },
  right: {
    id: 'add2',
    label: '+',
    arrayIndex: 3,
    left: { id: 'e', label: 'e', arrayIndex: 6 },
    right: { id: 'f', label: 'f', arrayIndex: 7 },
  },
};

export const PREORDER_CODE = [
  'void preOrder(BinaryTreeNode* t) {',
  '  if (t != nullptr) {',
  '    visit(t);',
  '    preOrder(t->leftChild);',
  '    preOrder(t->rightChild);',
  '  }',
  '}',
];

export const INORDER_CODE = [
  'void inOrder(BinaryTreeNode* t) {',
  '  if (t != nullptr) {',
  '    inOrder(t->leftChild);',
  '    visit(t);',
  '    inOrder(t->rightChild);',
  '  }',
  '}',
];

export const POSTORDER_CODE = [
  'void postOrder(BinaryTreeNode* t) {',
  '  if (t != nullptr) {',
  '    postOrder(t->leftChild);',
  '    postOrder(t->rightChild);',
  '    visit(t);',
  '  }',
  '}',
];

export const LEVEL_ORDER_CODE = [
  'void levelOrder(BinaryTreeNode* t) {',
  '  std::queue<BinaryTreeNode*> q; q.push(t);',
  '  while (!q.empty()) {',
  '    t = q.front(); q.pop();',
  '    visit(t);',
  '    if (t->leftChild != nullptr) q.push(t->leftChild);',
  '    if (t->rightChild != nullptr) q.push(t->rightChild);',
  '  }',
  '}',
];

export function toOneIndexedArray(root: BinaryTreeNodeData | null): (string | null)[] {
  if (!root) return [null];
  let maxIdx = 1;
  const map = new Map<number, string>();
  function walk(node: BinaryTreeNodeData | null | undefined) {
    if (!node) return;
    maxIdx = Math.max(maxIdx, node.arrayIndex);
    map.set(node.arrayIndex, node.label);
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  const arr: (string | null)[] = new Array(maxIdx + 1).fill(null);
  for (const [idx, lbl] of map.entries()) {
    arr[idx] = lbl;
  }
  return arr;
}

export function skewedArraySlotsNeeded(n: number): number {
  if (n <= 0) return 0;
  return Math.pow(2, n) - 1;
}

export function getTreeHeight(root: BinaryTreeNodeData | null | undefined): number {
  if (!root) return 0;
  return 1 + Math.max(getTreeHeight(root.left), getTreeHeight(root.right));
}

export function countTreeNodes(root: BinaryTreeNodeData | null | undefined): number {
  if (!root) return 0;
  return 1 + countTreeNodes(root.left) + countTreeNodes(root.right);
}

export function traceBinaryTraversal(
  root: BinaryTreeNodeData | null,
  mode: 'preorder' | 'inorder' | 'postorder' | 'levelorder'
): ExecutionStep<TraversalTraceState>[] {
  const steps: ExecutionStep<TraversalTraceState>[] = [];
  const visited: string[] = [];
  const callStack: string[] = [];

  if (!root) return steps;

  if (mode === 'levelorder') {
    const queue: BinaryTreeNodeData[] = [root];
    steps.push({
      line: 2,
      description: `Enqueue root node ${root.label} into FIFO queue.`,
      memory: [
        { name: 'Queue', value: `[${queue.map((n) => n.label).join(', ')}]`, changed: true },
        { name: 'Visited', value: '[]' },
      ],
      state: { visited: [], currentNodeId: root.id, queue: queue.map((n) => n.label), callStack: [], mode },
      mutatedNodes: [root.id],
    });

    while (queue.length > 0) {
      const node = queue.shift()!;
      steps.push({
        line: 4,
        description: `Dequeue front node ${node.label} (array slot ${node.arrayIndex}).`,
        memory: [
          { name: 't', value: node.label, changed: true },
          { name: 'Queue', value: `[${queue.map((n) => n.label).join(', ')}]`, changed: true },
        ],
        state: {
          visited: [...visited],
          currentNodeId: node.id,
          queue: queue.map((n) => n.label),
          callStack: [],
          mode,
        },
        activeNodes: [node.id],
      });

      visited.push(node.label);
      steps.push({
        line: 5,
        description: `Visit ${node.label}. Output sequence: ${visited.join(' -> ')}.`,
        memory: [
          { name: 't', value: node.label },
          { name: 'Visited', value: visited.join(' '), changed: true },
        ],
        state: {
          visited: [...visited],
          currentNodeId: node.id,
          queue: queue.map((n) => n.label),
          callStack: [],
          mode,
        },
        mutatedNodes: [node.id],
        output: visited.join(' '),
      });

      if (node.left) {
        queue.push(node.left);
        steps.push({
          line: 6,
          description: `Enqueue leftChild ${node.left.label} (slot ${node.left.arrayIndex}).`,
          memory: [
            { name: 't->leftChild', value: node.left.label },
            { name: 'Queue', value: `[${queue.map((n) => n.label).join(', ')}]`, changed: true },
          ],
          state: {
            visited: [...visited],
            currentNodeId: node.id,
            queue: queue.map((n) => n.label),
            callStack: [],
            mode,
          },
          activeNodes: [node.id],
          mutatedNodes: [node.left.id],
        });
      }

      if (node.right) {
        queue.push(node.right);
        steps.push({
          line: 7,
          description: `Enqueue rightChild ${node.right.label} (slot ${node.right.arrayIndex}).`,
          memory: [
            { name: 't->rightChild', value: node.right.label },
            { name: 'Queue', value: `[${queue.map((n) => n.label).join(', ')}]`, changed: true },
          ],
          state: {
            visited: [...visited],
            currentNodeId: node.id,
            queue: queue.map((n) => n.label),
            callStack: [],
            mode,
          },
          activeNodes: [node.id],
          mutatedNodes: [node.right.id],
        });
      }
    }
    return steps;
  }

  function walk(node: BinaryTreeNodeData | null | undefined) {
    if (!node) return;
    callStack.push(node.label);

    steps.push({
      line: 2,
      description: `Enter call frame t = ${node.label} (t != NULL is TRUE).`,
      memory: [
        { name: 't', value: node.label, changed: true },
        { name: 'CallStack', value: `[${callStack.join(' > ')}]`, changed: true },
        { name: 'Visited', value: visited.join(' ') || '∅' },
      ],
      state: {
        visited: [...visited],
        currentNodeId: node.id,
        queue: [],
        callStack: [...callStack],
        mode,
      },
      activeNodes: [node.id],
    });

    if (mode === 'preorder') {
      visited.push(node.label);
      steps.push({
        line: 3,
        description: `Visit ${node.label} first (Root -> Left -> Right).`,
        memory: [
          { name: 't', value: node.label },
          { name: 'Visited', value: visited.join(' '), changed: true },
        ],
        state: {
          visited: [...visited],
          currentNodeId: node.id,
          queue: [],
          callStack: [...callStack],
          mode,
        },
        mutatedNodes: [node.id],
        output: visited.join(' '),
      });
      if (node.left) walk(node.left);
      if (node.right) walk(node.right);
    } else if (mode === 'inorder') {
      if (node.left) walk(node.left);
      visited.push(node.label);
      steps.push({
        line: 4,
        description: `Visit ${node.label} in-order (Left -> Root -> Right).`,
        memory: [
          { name: 't', value: node.label },
          { name: 'Visited', value: visited.join(' '), changed: true },
        ],
        state: {
          visited: [...visited],
          currentNodeId: node.id,
          queue: [],
          callStack: [...callStack],
          mode,
        },
        mutatedNodes: [node.id],
        output: visited.join(' '),
      });
      if (node.right) walk(node.right);
    } else {
      if (node.left) walk(node.left);
      if (node.right) walk(node.right);
      visited.push(node.label);
      steps.push({
        line: 5,
        description: `Visit ${node.label} post-order (Left -> Right -> Root).`,
        memory: [
          { name: 't', value: node.label },
          { name: 'Visited', value: visited.join(' '), changed: true },
        ],
        state: {
          visited: [...visited],
          currentNodeId: node.id,
          queue: [],
          callStack: [...callStack],
          mode,
        },
        mutatedNodes: [node.id],
        output: visited.join(' '),
      });
    }

    callStack.pop();
  }

  walk(root);
  return steps;
}

export function getExpressionNotations(
  root: BinaryTreeNodeData,
  vars: Record<string, number> = { a: 2, b: 3, c: 9, d: 4, e: 1, f: 4 }
) {
  const prefix: string[] = [];
  const infixRaw: string[] = [];
  const postfix: string[] = [];

  function pre(n: BinaryTreeNodeData | null | undefined) {
    if (!n) return;
    prefix.push(n.label);
    pre(n.left);
    pre(n.right);
  }
  function ino(n: BinaryTreeNodeData | null | undefined) {
    if (!n) return;
    ino(n.left);
    infixRaw.push(n.label);
    ino(n.right);
  }
  function post(n: BinaryTreeNodeData | null | undefined) {
    if (!n) return;
    post(n.left);
    post(n.right);
    postfix.push(n.label);
  }
  function parenthesized(n: BinaryTreeNodeData | null | undefined): string {
    if (!n) return '';
    if (!n.left && !n.right) return n.label;
    return `(${parenthesized(n.left)} ${n.label} ${parenthesized(n.right)})`;
  }
  function evalNode(n: BinaryTreeNodeData | null | undefined): number {
    if (!n) return 0;
    if (!n.left && !n.right) {
      return vars[n.label] ?? Number(n.label) ?? 0;
    }
    const lv = evalNode(n.left);
    const rv = evalNode(n.right);
    switch (n.label) {
      case '+':
        return lv + rv;
      case '-':
        return lv - rv;
      case '*':
        return lv * rv;
      case '/':
        return rv === 0 ? 0 : lv / rv;
      default:
        return 0;
    }
  }

  pre(root);
  ino(root);
  post(root);

  return {
    prefix: prefix.join(' '),
    infixUnparenthesized: infixRaw.join(' '),
    infixParenthesized: parenthesized(root),
    postfix: postfix.join(' '),
    value: evalNode(root),
  };
}
