import type { ExecutionStep } from './types';

export interface BstNode {
  value: number;
  left: BstNode | null;
  right: BstNode | null;
}

export interface BstTraceState {
  tree: BstNode | null;
  operation: 'find' | 'insert' | 'remove' | 'findMin' | 'findMax';
  target: number;
  currentValue: number | null;
  comparisonPath: number[];
  resultMessage: string;
}

export const BST_FIND_CODE = [
  'Node* Find(int X, Node* T) {',
  '  if (T == nullptr) return nullptr;',
  '  else if (X < T->data)',
  '    return Find(X, T->Left);',
  '  else if (X > T->data)',
  '    return Find(X, T->Right);',
  '  else',
  '    return T;',
  '}',
];

export const BST_INSERT_CODE = [
  'Node* Insert(int X, Node* T) {',
  '  if (T == nullptr) return new Node(X, nullptr, nullptr);',
  '  else if (X < T->data)',
  '    T->Left = Insert(X, T->Left);',
  '  else if (X > T->data)',
  '    T->Right = Insert(X, T->Right);',
  '  // else X is already in tree: do nothing',
  '  return T;',
  '}',
];

export const BST_REMOVE_CODE = [
  'Node* Remove(int X, Node* T) {',
  '  if (T == nullptr) return nullptr;',
  '  if (X < T->data) T->Left = Remove(X, T->Left);',
  '  else if (X > T->data) T->Right = Remove(X, T->Right);',
  '  else if (T->Left && T->Right) { // Case 3: 2 children',
  '    Node* rep = FindMin(T->Right); // or FindMax(T->Left)',
  '    T->data = rep->data;',
  '    T->Right = Remove(rep->data, T->Right);',
  '  } else { // Case 1 & 2: 0 or 1 child',
  '    T = (T->Left != nullptr) ? T->Left : T->Right;',
  '  }',
  '  return T;',
  '}',
];

export function cloneBst(node: BstNode | null): BstNode | null {
  if (!node) return null;
  return {
    value: node.value,
    left: cloneBst(node.left),
    right: cloneBst(node.right),
  };
}

export function insertBstDirect(node: BstNode | null, x: number): BstNode {
  if (!node) return { value: x, left: null, right: null };
  if (x < node.value) return { ...node, left: insertBstDirect(node.left, x) };
  if (x > node.value) return { ...node, right: insertBstDirect(node.right, x) };
  return cloneBst(node)!;
}

export function buildBstFromValues(values: number[]): BstNode | null {
  let root: BstNode | null = null;
  for (const v of values) {
    root = insertBstDirect(root, v);
  }
  return root;
}

export const DEFAULT_BST_VALUES = [10, 8, 15, 4, 13, 20];

export function getBstHeight(node: BstNode | null): number {
  if (!node) return 0;
  return 1 + Math.max(getBstHeight(node.left), getBstHeight(node.right));
}

export function findMinBst(node: BstNode | null): BstNode | null {
  if (!node) return null;
  let curr: BstNode = node;
  while (curr.left) curr = curr.left;
  return curr;
}

export function findMaxBst(node: BstNode | null): BstNode | null {
  if (!node) return null;
  let curr: BstNode = node;
  while (curr.right) curr = curr.right;
  return curr;
}

export function bstInOrderValues(node: BstNode | null): number[] {
  if (!node) return [];
  return [...bstInOrderValues(node.left), node.value, ...bstInOrderValues(node.right)];
}

export function traceBstFind(root: BstNode | null, x: number): ExecutionStep<BstTraceState>[] {
  const steps: ExecutionStep<BstTraceState>[] = [];
  const path: number[] = [];

  function walk(node: BstNode | null) {
    if (!node) {
      steps.push({
        line: 2,
        description: `Reached NULL pointer — key ${x} is not present in BST.`,
        memory: [
          { name: 'T', value: 'NULL', changed: true },
          { name: 'X', value: String(x) },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'find',
          target: x,
          currentValue: null,
          comparisonPath: [...path],
          resultMessage: `NOT FOUND (${x})`,
        },
        output: `Find(${x}) -> NULL`,
      });
      return;
    }

    path.push(node.value);
    steps.push({
      line: 1,
      description: `Compare X (${x}) against T.data (${node.value}).`,
      memory: [
        { name: 'T->data', value: String(node.value), changed: true },
        { name: 'X', value: String(x) },
        { name: 'Path', value: path.join(' -> '), changed: true },
      ],
      state: {
        tree: cloneBst(root),
        operation: 'find',
        target: x,
        currentValue: node.value,
        comparisonPath: [...path],
        resultMessage: `Visiting ${node.value}`,
      },
      activeNodes: path.map((v) => `bst-${v}`),
    });

    if (x < node.value) {
      steps.push({
        line: 4,
        description: `${x} < ${node.value}: discard right subtree, recurse into T->Left.`,
        memory: [
          { name: 'X < T->data', value: 'TRUE', changed: true },
          { name: 'Branch', value: 'LEFT', changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'find',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Branch Left from ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      walk(node.left);
    } else if (x > node.value) {
      steps.push({
        line: 6,
        description: `${x} > ${node.value}: discard left subtree, recurse into T->Right.`,
        memory: [
          { name: 'X > T->data', value: 'TRUE', changed: true },
          { name: 'Branch', value: 'RIGHT', changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'find',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Branch Right from ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      walk(node.right);
    } else {
      steps.push({
        line: 8,
        description: `Match found! T->data == ${x}. Return pointer to node ${node.value} in O(d) = ${path.length} comparisons.`,
        memory: [
          { name: 'T->data', value: String(node.value) },
          { name: 'Return', value: `Node(${node.value})`, changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'find',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `FOUND ${node.value}`,
        },
        mutatedNodes: [`bst-${node.value}`],
        output: `Find(${x}) -> Node(${node.value})`,
      });
    }
  }

  walk(root);
  return steps;
}

export function traceBstInsert(root: BstNode | null, x: number): ExecutionStep<BstTraceState>[] {
  const steps: ExecutionStep<BstTraceState>[] = [];
  const path: number[] = [];
  const working = cloneBst(root);

  function walk(node: BstNode | null): BstNode {
    if (!node) {
      const created: BstNode = { value: x, left: null, right: null };
      return created;
    }

    path.push(node.value);
    steps.push({
      line: 1,
      description: `Inspect node ${node.value} while inserting ${x}.`,
      memory: [
        { name: 'T->data', value: String(node.value), changed: true },
        { name: 'X', value: String(x) },
      ],
      state: {
        tree: cloneBst(working),
        operation: 'insert',
        target: x,
        currentValue: node.value,
        comparisonPath: [...path],
        resultMessage: `Checking ${node.value}`,
      },
      activeNodes: path.map((v) => `bst-${v}`),
    });

    if (x < node.value) {
      steps.push({
        line: 4,
        description: `${x} < ${node.value}: follow T->Left.`,
        memory: [{ name: 'Branch', value: 'T->Left', changed: true }],
        state: {
          tree: cloneBst(working),
          operation: 'insert',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Go Left from ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      node.left = walk(node.left);
    } else if (x > node.value) {
      steps.push({
        line: 6,
        description: `${x} > ${node.value}: follow T->Right.`,
        memory: [{ name: 'Branch', value: 'T->Right', changed: true }],
        state: {
          tree: cloneBst(working),
          operation: 'insert',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Go Right from ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      node.right = walk(node.right);
    } else {
      steps.push({
        line: 7,
        description: `Duplicate key ${x} already exists — BST invariant requires unique keys, do nothing.`,
        memory: [{ name: 'Duplicate', value: String(x), changed: true }],
        state: {
          tree: cloneBst(working),
          operation: 'insert',
          target: x,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Duplicate ${x} ignored`,
        },
        mutatedNodes: [`bst-${node.value}`],
        output: `Insert(${x}) -> Already Present`,
      });
    }
    return node;
  }

  const finalTree = insertBstDirect(working, x);
  if (!working) {
    steps.push({
      line: 2,
      description: `Tree is empty (T == NULL). Allocate root Node(${x}).`,
      memory: [
        { name: 'T', value: `Node(${x})`, changed: true },
        { name: 'X', value: String(x) },
      ],
      state: {
        tree: finalTree,
        operation: 'insert',
        target: x,
        currentValue: x,
        comparisonPath: [x],
        resultMessage: `Inserted root ${x}`,
      },
      mutatedNodes: [`bst-${x}`],
      output: `Insert(${x}) -> Created Root`,
    });
    return steps;
  }

  const existed = bstInOrderValues(root).includes(x);
  walk(cloneBst(working));
  if (!existed) {
    steps.push({
      line: 2,
      description: `Reached NULL leaf position. Allocate Node(${x}) and link into parent pointer.`,
      memory: [
        { name: 'new Node', value: String(x), changed: true },
        { name: 'Height', value: String(getBstHeight(finalTree)), changed: true },
      ],
      state: {
        tree: finalTree,
        operation: 'insert',
        target: x,
        currentValue: x,
        comparisonPath: [...path, x],
        resultMessage: `Inserted ${x}`,
      },
      activeNodes: path.map((v) => `bst-${v}`),
      mutatedNodes: [`bst-${x}`],
      output: `Insert(${x}) -> Linked`,
    });
  }

  return steps;
}

export function traceBstRemove(
  root: BstNode | null,
  x: number,
  strategy: 'rightMin' | 'leftMax' = 'rightMin'
): ExecutionStep<BstTraceState>[] {
  const steps: ExecutionStep<BstTraceState>[] = [];
  const path: number[] = [];

  function removeRec(node: BstNode | null, key: number): BstNode | null {
    if (!node) {
      steps.push({
        line: 2,
        description: `T == NULL — key ${key} not found.`,
        memory: [{ name: 'T', value: 'NULL', changed: true }],
        state: {
          tree: cloneBst(root),
          operation: 'remove',
          target: key,
          currentValue: null,
          comparisonPath: [...path],
          resultMessage: `Key ${key} not found`,
        },
        output: `Remove(${key}) -> Not Found`,
      });
      return null;
    }

    path.push(node.value);
    if (key < node.value) {
      steps.push({
        line: 3,
        description: `${key} < ${node.value}: recurse left to locate ${key}.`,
        memory: [
          { name: 'T->data', value: String(node.value) },
          { name: 'Branch', value: 'Left', changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'remove',
          target: key,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Searching left of ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      return { ...node, left: removeRec(node.left, key) };
    }

    if (key > node.value) {
      steps.push({
        line: 4,
        description: `${key} > ${node.value}: recurse right to locate ${key}.`,
        memory: [
          { name: 'T->data', value: String(node.value) },
          { name: 'Branch', value: 'Right', changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'remove',
          target: key,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Searching right of ${node.value}`,
        },
        activeNodes: path.map((v) => `bst-${v}`),
      });
      return { ...node, right: removeRec(node.right, key) };
    }

    // Found node to remove
    if (node.left && node.right) {
      const replacement =
        strategy === 'rightMin' ? findMinBst(node.right)! : findMaxBst(node.left)!;
      steps.push({
        line: 5,
        description: `Case 3 (Two Children): node ${node.value} has both Left (${node.left.value}) and Right (${node.right.value}).`,
        memory: [
          { name: 'Target', value: String(node.value) },
          { name: 'Case', value: '2 CHILDREN', changed: true },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'remove',
          target: key,
          currentValue: node.value,
          comparisonPath: [...path],
          resultMessage: `Case 3 at ${node.value}`,
        },
        mutatedNodes: [`bst-${node.value}`],
      });

      steps.push({
        line: 6,
        description:
          strategy === 'rightMin'
            ? `Locate FindMin(T->Right) = ${replacement.value}.`
            : `Locate FindMax(T->Left) = ${replacement.value}.`,
        memory: [
          { name: 'rep', value: String(replacement.value), changed: true },
          { name: 'Strategy', value: strategy === 'rightMin' ? 'Right-Min' : 'Left-Max' },
        ],
        state: {
          tree: cloneBst(root),
          operation: 'remove',
          target: key,
          currentValue: replacement.value,
          comparisonPath: [...path, replacement.value],
          resultMessage: `Found replacement ${replacement.value}`,
        },
        activeNodes: [`bst-${node.value}`],
        mutatedNodes: [`bst-${replacement.value}`],
      });

      const updated: BstNode =
        strategy === 'rightMin'
          ? {
              value: replacement.value,
              left: cloneBst(node.left),
              right: removeWithoutTrace(node.right, replacement.value),
            }
          : {
              value: replacement.value,
              left: removeWithoutTrace(node.left, replacement.value),
              right: cloneBst(node.right),
            };

      steps.push({
        line: 8,
        description: `Copy ${replacement.value} into node and delete original ${replacement.value} (which has at most 1 child).`,
        memory: [
          { name: 'T->data', value: String(replacement.value), changed: true },
          { name: 'Removed', value: String(key) },
        ],
        state: {
          tree: replaceSubtree(root, key, updated),
          operation: 'remove',
          target: key,
          currentValue: replacement.value,
          comparisonPath: [...path],
          resultMessage: `Replaced ${key} with ${replacement.value}`,
        },
        mutatedNodes: [`bst-${replacement.value}`],
        output: `Removed ${key} via ${replacement.value}`,
      });
      return updated;
    }

    // Case 1 or Case 2
    const child = node.left ?? node.right;
    const caseLabel = !node.left && !node.right ? 'Case 1 (Leaf)' : 'Case 2 (Single Child)';
    steps.push({
      line: 10,
      description: `${caseLabel}: bypass ${node.value} and link parent pointer to ${
        child ? `Node(${child.value})` : 'NULL'
      }.`,
      memory: [
        { name: 'Case', value: caseLabel, changed: true },
        { name: 'Child', value: child ? String(child.value) : 'NULL', changed: true },
      ],
      state: {
        tree: removeWithoutTrace(root, key),
        operation: 'remove',
        target: key,
        currentValue: child ? child.value : null,
        comparisonPath: [...path],
        resultMessage: `Removed ${key} (${caseLabel})`,
      },
      mutatedNodes: child ? [`bst-${child.value}`] : [],
      output: `Removed ${key} (${caseLabel})`,
    });
    return child;
  }

  const afterTree = removeRec(cloneBst(root), x);
  if (steps.length > 0) {
    steps[steps.length - 1] = {
      ...steps[steps.length - 1],
      state: {
        ...steps[steps.length - 1].state,
        tree: afterTree,
      },
    };
  }
  return steps;
}

function removeWithoutTrace(node: BstNode | null, key: number): BstNode | null {
  if (!node) return null;
  if (key < node.value) return { ...node, left: removeWithoutTrace(node.left, key) };
  if (key > node.value) return { ...node, right: removeWithoutTrace(node.right, key) };
  if (node.left && node.right) {
    const rep = findMinBst(node.right)!;
    return {
      value: rep.value,
      left: cloneBst(node.left),
      right: removeWithoutTrace(node.right, rep.value),
    };
  }
  return node.left ?? node.right;
}

function replaceSubtree(root: BstNode | null, key: number, replacement: BstNode): BstNode | null {
  if (!root) return null;
  if (key < root.value) return { ...root, left: replaceSubtree(root.left, key, replacement) };
  if (key > root.value) return { ...root, right: replaceSubtree(root.right, key, replacement) };
  return replacement;
}
