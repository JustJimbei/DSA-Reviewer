import type { ExecutionStep } from './types';

export type HeapMode = 'min' | 'max';

export interface HeapTraceState {
  array: (number | null)[]; // index 0 is always null
  size: number;
  holeIndex: number | null;
  floatingValue: number | null;
  mode: HeapMode;
  returnedValue?: number | null;
}

export const HEAP_INSERT_CODE = [
  'void Insert(int X) {',
  '  int hole = ++N; // create hole at end of array',
  '  while (hole > 1 && X < array[hole / 2]) {',
  '    array[hole] = array[hole / 2]; // percolate UP',
  '    hole = hole / 2;',
  '  }',
  '  array[hole] = X;',
  '}',
];

export const HEAP_DELETEMIN_CODE = [
  'int DeleteMin() {',
  '  int minItem = array[1];',
  '  int Y = array[N--]; // last element to relocate',
  '  int hole = 1;',
  '  while (2 * hole <= N) {',
  '    int child = 2 * hole;',
  '    if (child + 1 <= N && array[child + 1] < array[child]) child++;',
  '    if (array[child] < Y) { array[hole] = array[child]; hole = child; }',
  '    else break;',
  '  }',
  '  array[hole] = Y;',
  '  return minItem;',
  '}',
];

export const DEFAULT_MIN_HEAP: (number | null)[] = [null, 4, 8, 6, 14, 9, 7, 18];

export function heapShouldBubble(childVal: number, parentVal: number, mode: HeapMode): boolean {
  return mode === 'min' ? childVal < parentVal : childVal > parentVal;
}

export function traceHeapInsert(
  initialArray: (number | null)[],
  x: number,
  mode: HeapMode = 'min'
): ExecutionStep<HeapTraceState>[] {
  const arr = [...initialArray];
  if (arr.length === 0) arr[0] = null;
  let n = arr.length - 1;
  let hole = n + 1;
  arr[hole] = null; // hole at N+1

  const steps: ExecutionStep<HeapTraceState>[] = [
    {
      line: 2,
      description: `Create hole at first unused slot ${hole} (slot 0 stays blank). Floating X = ${x}.`,
      memory: [
        { name: 'N', value: String(hole), changed: true },
        { name: 'hole', value: String(hole), changed: true },
        { name: 'X', value: String(x) },
      ],
      state: { array: [...arr], size: hole, holeIndex: hole, floatingValue: x, mode },
      mutatedNodes: [`heap-${hole}`],
    },
  ];

  while (hole > 1) {
    const parentIdx = Math.floor(hole / 2);
    const parentVal = arr[parentIdx]!;
    const violates = heapShouldBubble(x, parentVal, mode);

    steps.push({
      line: 3,
      description: `Compare X (${x}) with parent array[${parentIdx}] (${parentVal}): ${
        violates
          ? `${x} ${mode === 'min' ? '<' : '>'} ${parentVal} (must percolate UP)`
          : `heap order holds — stop bubbling`
      }.`,
      memory: [
        { name: 'hole', value: String(hole) },
        { name: 'hole / 2', value: String(parentIdx) },
        { name: `array[${parentIdx}]`, value: String(parentVal) },
        { name: 'Percolate?', value: String(violates), changed: true },
      ],
      state: { array: [...arr], size: hole, holeIndex: hole, floatingValue: x, mode },
      activeNodes: [`heap-${hole}`, `heap-${parentIdx}`],
    });

    if (!violates) break;

    arr[hole] = parentVal;
    arr[parentIdx] = null;
    const oldHole = hole;
    hole = parentIdx;

    steps.push({
      line: 4,
      description: `Slide parent ${parentVal} down to slot ${oldHole}; hole moves up to slot ${hole}.`,
      memory: [
        { name: `array[${oldHole}]`, value: String(parentVal), changed: true },
        { name: 'hole', value: String(hole), changed: true },
      ],
      state: { array: [...arr], size: arr.length - 1, holeIndex: hole, floatingValue: x, mode },
      mutatedNodes: [`heap-${oldHole}`, `heap-${hole}`],
    });
  }

  arr[hole] = x;
  steps.push({
    line: 7,
    description: `Place X = ${x} into slot ${hole}. Complete binary tree and heap order preserved in O(log N).`,
    memory: [
      { name: `array[${hole}]`, value: String(x), changed: true },
      { name: 'N', value: String(arr.length - 1) },
    ],
    state: { array: [...arr], size: arr.length - 1, holeIndex: null, floatingValue: null, mode },
    mutatedNodes: [`heap-${hole}`],
    output: `Inserted ${x} at slot ${hole}`,
  });

  return steps;
}

export function traceHeapDeleteRoot(
  initialArray: (number | null)[],
  mode: HeapMode = 'min'
): ExecutionStep<HeapTraceState>[] {
  const arr = [...initialArray];
  if (arr.length <= 1) return [];

  const rootVal = arr[1]!;
  let n = arr.length - 1;
  if (n === 1) {
    return [
      {
        line: 2,
        description: `Only 1 element in heap: remove and return array[1] = ${rootVal}.`,
        memory: [
          { name: 'minItem', value: String(rootVal), changed: true },
          { name: 'N', value: '0', changed: true },
        ],
        state: {
          array: [null],
          size: 0,
          holeIndex: null,
          floatingValue: null,
          mode,
          returnedValue: rootVal,
        },
        output: `Deleted ${rootVal}`,
      },
    ];
  }

  const y = arr.pop()!;
  n = arr.length - 1;
  arr[1] = null;
  let hole = 1;

  const steps: ExecutionStep<HeapTraceState>[] = [
    {
      line: 2,
      description: `Extract root array[1] = ${rootVal}, leaving a hole at slot 1.`,
      memory: [
        { name: 'minItem', value: String(rootVal), changed: true },
        { name: 'hole', value: '1', changed: true },
      ],
      state: {
        array: [...arr],
        size: n,
        holeIndex: 1,
        floatingValue: y,
        mode,
        returnedValue: rootVal,
      },
      mutatedNodes: ['heap-1'],
    },
    {
      line: 3,
      description: `Take last element Y = ${y} from slot ${n + 1} (decrement N to ${n}) to percolate DOWN.`,
      memory: [
        { name: 'Y', value: String(y), changed: true },
        { name: 'N', value: String(n), changed: true },
        { name: 'hole', value: '1' },
      ],
      state: {
        array: [...arr],
        size: n,
        holeIndex: 1,
        floatingValue: y,
        mode,
        returnedValue: rootVal,
      },
      activeNodes: ['heap-1'],
    },
  ];

  while (2 * hole <= n) {
    let child = 2 * hole;
    if (
      child + 1 <= n &&
      heapShouldBubble(arr[child + 1]!, arr[child]!, mode)
    ) {
      child++;
    }

    const childVal = arr[child]!;
    const shouldMove = heapShouldBubble(childVal, y, mode);

    steps.push({
      line: 7,
      description: `Select ${mode === 'min' ? 'smaller' : 'larger'} child slot ${child} (value ${childVal}) and compare with Y (${y}).`,
      memory: [
        { name: 'hole', value: String(hole) },
        { name: 'child', value: String(child), changed: true },
        { name: `array[${child}]`, value: String(childVal) },
        { name: 'Y', value: String(y) },
      ],
      state: {
        array: [...arr],
        size: n,
        holeIndex: hole,
        floatingValue: y,
        mode,
        returnedValue: rootVal,
      },
      activeNodes: [`heap-${hole}`, `heap-${child}`],
    });

    if (shouldMove) {
      arr[hole] = childVal;
      arr[child] = null;
      const oldHole = hole;
      hole = child;

      steps.push({
        line: 8,
        description: `Promote ${childVal} from slot ${child} to slot ${oldHole}; hole percolates DOWN to slot ${hole}.`,
        memory: [
          { name: `array[${oldHole}]`, value: String(childVal), changed: true },
          { name: 'hole', value: String(hole), changed: true },
        ],
        state: {
          array: [...arr],
          size: n,
          holeIndex: hole,
          floatingValue: y,
          mode,
          returnedValue: rootVal,
        },
        mutatedNodes: [`heap-${oldHole}`, `heap-${hole}`],
      });
    } else {
      steps.push({
        line: 9,
        description: `Y (${y}) fits cleanly above child (${childVal}). Break out of loop.`,
        memory: [
          { name: 'hole', value: String(hole) },
          { name: 'Y', value: String(y) },
        ],
        state: {
          array: [...arr],
          size: n,
          holeIndex: hole,
          floatingValue: y,
          mode,
          returnedValue: rootVal,
        },
        activeNodes: [`heap-${hole}`],
      });
      break;
    }
  }

  arr[hole] = y;
  steps.push({
    line: 11,
    description: `Place Y = ${y} into hole at slot ${hole} and return ${rootVal}.`,
    memory: [
      { name: `array[${hole}]`, value: String(y), changed: true },
      { name: 'Return', value: String(rootVal), changed: true },
    ],
    state: {
      array: [...arr],
      size: n,
      holeIndex: null,
      floatingValue: null,
      mode,
      returnedValue: rootVal,
    },
    mutatedNodes: [`heap-${hole}`],
    output: `Deleted ${rootVal} -> root is now ${arr[1]}`,
  });

  return steps;
}
