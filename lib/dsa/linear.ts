import type { ExecutionStep } from './types';

export interface StackTraceState {
  stack: (string | number | null)[];
  top: number;
  maxSize: number;
  status: 'READY' | 'PUSHED' | 'POPPED' | 'OVERFLOW' | 'UNDERFLOW';
  returnValue?: string | number | null;
}

export interface CircularQueueTraceState {
  arr: (string | number | null)[];
  front: number;
  rear: number;
  size: number;
  maxSize: number;
  status: 'READY' | 'ENQUEUED' | 'DEQUEUED' | 'FULL' | 'EMPTY';
  returnValue?: string | number | null;
}

export const STACK_PUSH_CODE = [
  'int Push(int Stack[], int& Top, int Max_size, int X) {',
  '  if (Top < Max_size - 1) {',
  '    Top = Top + 1;',
  '    Stack[Top] = X;',
  '  } else {',
  '    return -1; // Stack Overflow',
  '  }',
  '  return Top;',
  '}',
];

export const STACK_POP_CODE = [
  'int Pop(int Stack[], int& Top) {',
  '  if (Top > -1) {',
  '    int X = Stack[Top];',
  '    Stack[Top] = 0;',
  '    Top = Top - 1;',
  '    return X;',
  '  }',
  '  return -1; // Stack Underflow',
  '}',
];

export const QUEUE_ENQUEUE_CODE = [
  'std::string Enqueue(std::vector<std::string>& Queue, int Front, int& Rear, int& Size, int Max_Size, const std::string& X) {',
  '  if (Size == Max_Size) return "Queue Full";',
  '  Rear = (Rear + 1) % Max_Size;',
  '  Queue[Rear] = X;',
  '  Size = Size + 1;',
  '  return "OK";',
  '}',
];

export const QUEUE_DEQUEUE_CODE = [
  'std::string Dequeue(std::vector<std::string>& Queue, int& Front, int Rear, int& Size, int Max_Size) {',
  '  if (Size == 0) return "Queue Empty";',
  '  std::string X = Queue[Front];',
  '  Queue[Front] = "";',
  '  Front = (Front + 1) % Max_Size;',
  '  Size = Size - 1;',
  '  return X;',
  '}',
];

export function traceStackPush(
  initialStack: (string | number | null)[],
  initialTop: number,
  maxSize: number,
  value: string | number
): ExecutionStep<StackTraceState>[] {
  const arr = [...initialStack];
  while (arr.length < maxSize) arr.push(null);

  const steps: ExecutionStep<StackTraceState>[] = [
    {
      line: 1,
      description: `Invoke Push(X = ${value}) with Top = ${initialTop}, Max_size = ${maxSize}.`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'Max_size - 1', value: String(maxSize - 1) },
        { name: 'X', value: String(value) },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY' },
      activeNodes: initialTop >= 0 ? [`slot-${initialTop}`] : [],
    },
    {
      line: 2,
      description: `Check capacity guard: Top (${initialTop}) < Max_size - 1 (${maxSize - 1}) is ${
        initialTop < maxSize - 1 ? 'TRUE' : 'FALSE'
      }.`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'Top < Max_size - 1', value: String(initialTop < maxSize - 1), changed: true },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY' },
      activeNodes: initialTop >= 0 ? [`slot-${initialTop}`] : [],
    },
  ];

  if (initialTop < maxSize - 1) {
    const nextTop = initialTop + 1;
    steps.push({
      line: 3,
      description: `Increment Top from ${initialTop} to ${nextTop}.`,
      memory: [
        { name: 'Top', value: String(nextTop), changed: true },
        { name: 'X', value: String(value) },
      ],
      state: { stack: [...arr], top: nextTop, maxSize, status: 'READY' },
      mutatedNodes: [`slot-${nextTop}`],
    });

    arr[nextTop] = value;
    steps.push({
      line: 4,
      description: `Write Stack[${nextTop}] = ${value}. LIFO top now holds ${value}.`,
      memory: [
        { name: 'Top', value: String(nextTop) },
        { name: `Stack[${nextTop}]`, value: String(value), changed: true },
      ],
      state: { stack: [...arr], top: nextTop, maxSize, status: 'PUSHED', returnValue: nextTop },
      mutatedNodes: [`slot-${nextTop}`],
      output: `Pushed ${value} -> Top = ${nextTop}`,
    });

    steps.push({
      line: 8,
      description: `Return updated Top = ${nextTop} in O(1) time.`,
      memory: [{ name: 'Top', value: String(nextTop) }],
      state: { stack: [...arr], top: nextTop, maxSize, status: 'PUSHED', returnValue: nextTop },
      activeNodes: [`slot-${nextTop}`],
      output: `Pushed ${value} -> Top = ${nextTop}`,
    });
  } else {
    steps.push({
      line: 6,
      description: `Top == Max_size - 1 (${maxSize - 1}). Stack Overflow — cannot insert ${value}.`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'Status', value: 'OVERFLOW', changed: true },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'OVERFLOW', returnValue: 'Stack Overflow' },
      mutatedNodes: [`slot-${initialTop}`],
      output: 'ERROR: Stack Overflow',
    });
  }

  return steps;
}

export function traceStackPop(
  initialStack: (string | number | null)[],
  initialTop: number,
  maxSize: number
): ExecutionStep<StackTraceState>[] {
  const arr = [...initialStack];
  while (arr.length < maxSize) arr.push(null);

  const steps: ExecutionStep<StackTraceState>[] = [
    {
      line: 1,
      description: `Invoke Pop() with Top = ${initialTop}.`,
      memory: [{ name: 'Top', value: String(initialTop) }],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY' },
      activeNodes: initialTop >= 0 ? [`slot-${initialTop}`] : [],
    },
    {
      line: 2,
      description: `Check underflow guard: Top (${initialTop}) > -1 is ${
        initialTop > -1 ? 'TRUE' : 'FALSE'
      }.`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'Top > -1', value: String(initialTop > -1), changed: true },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY' },
      activeNodes: initialTop >= 0 ? [`slot-${initialTop}`] : [],
    },
  ];

  if (initialTop > -1) {
    const popped = arr[initialTop];
    steps.push({
      line: 3,
      description: `Read X = Stack[${initialTop}] (${popped}).`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'X', value: String(popped), changed: true },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY', returnValue: popped },
      activeNodes: [`slot-${initialTop}`],
    });

    arr[initialTop] = null;
    steps.push({
      line: 4,
      description: `Clear Stack[${initialTop}] = null.`,
      memory: [
        { name: `Stack[${initialTop}]`, value: 'null', changed: true },
        { name: 'X', value: String(popped) },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'READY', returnValue: popped },
      mutatedNodes: [`slot-${initialTop}`],
    });

    const nextTop = initialTop - 1;
    steps.push({
      line: 5,
      description: `Decrement Top from ${initialTop} to ${nextTop}.`,
      memory: [
        { name: 'Top', value: String(nextTop), changed: true },
        { name: 'X', value: String(popped) },
      ],
      state: { stack: [...arr], top: nextTop, maxSize, status: 'POPPED', returnValue: popped },
      activeNodes: nextTop >= 0 ? [`slot-${nextTop}`] : [],
      output: `Popped ${popped} -> Top = ${nextTop}`,
    });

    steps.push({
      line: 6,
      description: `Return X = ${popped} in O(1) time.`,
      memory: [
        { name: 'Top', value: String(nextTop) },
        { name: 'Return', value: String(popped) },
      ],
      state: { stack: [...arr], top: nextTop, maxSize, status: 'POPPED', returnValue: popped },
      activeNodes: nextTop >= 0 ? [`slot-${nextTop}`] : [],
      output: `Popped ${popped} -> Top = ${nextTop}`,
    });
  } else {
    steps.push({
      line: 8,
      description: `Top == -1. Stack Underflow — stack is empty.`,
      memory: [
        { name: 'Top', value: String(initialTop) },
        { name: 'Status', value: 'UNDERFLOW', changed: true },
      ],
      state: { stack: [...arr], top: initialTop, maxSize, status: 'UNDERFLOW', returnValue: 'Stack Underflow' },
      output: 'ERROR: Stack Underflow',
    });
  }

  return steps;
}

export function traceCircularEnqueue(
  initialArr: (string | number | null)[],
  front: number,
  rear: number,
  size: number,
  maxSize: number,
  value: string | number
): ExecutionStep<CircularQueueTraceState>[] {
  const arr = [...initialArr];
  while (arr.length < maxSize) arr.push(null);

  const steps: ExecutionStep<CircularQueueTraceState>[] = [
    {
      line: 1,
      description: `Invoke Enqueue(X = ${value}) with Front = ${front}, Rear = ${rear}, Size = ${size}.`,
      memory: [
        { name: 'Front', value: String(front) },
        { name: 'Rear', value: String(rear) },
        { name: 'Size', value: String(size) },
        { name: 'X', value: String(value) },
      ],
      state: { arr: [...arr], front, rear, size, maxSize, status: 'READY' },
      activeNodes: [`q-${front}`, `q-${rear}`],
    },
    {
      line: 2,
      description: `Disambiguate full vs empty using Size: Size (${size}) == Max_Size (${maxSize}) is ${
        size === maxSize ? 'TRUE' : 'FALSE'
      }.`,
      memory: [
        { name: 'Size', value: String(size) },
        { name: 'IsFull', value: String(size === maxSize), changed: true },
      ],
      state: { arr: [...arr], front, rear, size, maxSize, status: size === maxSize ? 'FULL' : 'READY' },
      activeNodes: [`q-${front}`, `q-${rear}`],
      output: size === maxSize ? 'ERROR: Queue Full' : undefined,
    },
  ];

  if (size === maxSize) {
    return steps;
  }

  const nextRear = (rear + 1) % maxSize;
  steps.push({
    line: 3,
    description: `Wrap Rear via modulo: (${rear} + 1) % ${maxSize} = ${nextRear}.`,
    memory: [
      { name: 'Front', value: String(front) },
      { name: 'Rear', value: String(nextRear), changed: true },
      { name: 'Size', value: String(size) },
    ],
    state: { arr: [...arr], front, rear: nextRear, size, maxSize, status: 'READY' },
    mutatedNodes: [`q-${nextRear}`],
  });

  arr[nextRear] = value;
  steps.push({
    line: 4,
    description: `Store Queue[${nextRear}] = ${value}.`,
    memory: [
      { name: `Queue[${nextRear}]`, value: String(value), changed: true },
      { name: 'Rear', value: String(nextRear) },
    ],
    state: { arr: [...arr], front, rear: nextRear, size, maxSize, status: 'READY' },
    mutatedNodes: [`q-${nextRear}`],
  });

  const nextSize = size + 1;
  steps.push({
    line: 5,
    description: `Increment Size to ${nextSize}.`,
    memory: [
      { name: 'Front', value: String(front) },
      { name: 'Rear', value: String(nextRear) },
      { name: 'Size', value: String(nextSize), changed: true },
    ],
    state: { arr: [...arr], front, rear: nextRear, size: nextSize, maxSize, status: 'ENQUEUED', returnValue: 'OK' },
    activeNodes: [`q-${front}`],
    mutatedNodes: [`q-${nextRear}`],
    output: `Enqueued ${value} at slot ${nextRear} (Size = ${nextSize})`,
  });

  steps.push({
    line: 6,
    description: `Return "OK" in O(1) time.`,
    memory: [
      { name: 'Front', value: String(front) },
      { name: 'Rear', value: String(nextRear) },
      { name: 'Size', value: String(nextSize) },
    ],
    state: { arr: [...arr], front, rear: nextRear, size: nextSize, maxSize, status: 'ENQUEUED', returnValue: 'OK' },
    activeNodes: [`q-${front}`, `q-${nextRear}`],
    output: `Enqueued ${value} at slot ${nextRear} (Size = ${nextSize})`,
  });

  return steps;
}

export function traceCircularDequeue(
  initialArr: (string | number | null)[],
  front: number,
  rear: number,
  size: number,
  maxSize: number
): ExecutionStep<CircularQueueTraceState>[] {
  const arr = [...initialArr];
  while (arr.length < maxSize) arr.push(null);

  const steps: ExecutionStep<CircularQueueTraceState>[] = [
    {
      line: 1,
      description: `Invoke Dequeue() with Front = ${front}, Rear = ${rear}, Size = ${size}.`,
      memory: [
        { name: 'Front', value: String(front) },
        { name: 'Rear', value: String(rear) },
        { name: 'Size', value: String(size) },
      ],
      state: { arr: [...arr], front, rear, size, maxSize, status: 'READY' },
      activeNodes: [`q-${front}`, `q-${rear}`],
    },
    {
      line: 2,
      description: `Check emptiness via Size: Size (${size}) == 0 is ${size === 0 ? 'TRUE' : 'FALSE'}.`,
      memory: [
        { name: 'Size', value: String(size) },
        { name: 'IsEmpty', value: String(size === 0), changed: true },
      ],
      state: { arr: [...arr], front, rear, size, maxSize, status: size === 0 ? 'EMPTY' : 'READY' },
      activeNodes: [`q-${front}`, `q-${rear}`],
      output: size === 0 ? 'ERROR: Queue Empty' : undefined,
    },
  ];

  if (size === 0) {
    return steps;
  }

  const dequeued = arr[front];
  steps.push({
    line: 3,
    description: `Read X = Queue[${front}] (${dequeued}).`,
    memory: [
      { name: 'Front', value: String(front) },
      { name: 'X', value: String(dequeued), changed: true },
    ],
    state: { arr: [...arr], front, rear, size, maxSize, status: 'READY', returnValue: dequeued },
    activeNodes: [`q-${front}`],
  });

  arr[front] = null;
  steps.push({
    line: 4,
    description: `Clear Queue[${front}] = null.`,
    memory: [
      { name: `Queue[${front}]`, value: 'null', changed: true },
      { name: 'X', value: String(dequeued) },
    ],
    state: { arr: [...arr], front, rear, size, maxSize, status: 'READY', returnValue: dequeued },
    mutatedNodes: [`q-${front}`],
  });

  const nextFront = (front + 1) % maxSize;
  steps.push({
    line: 5,
    description: `Advance Front via modulo: (${front} + 1) % ${maxSize} = ${nextFront}.`,
    memory: [
      { name: 'Front', value: String(nextFront), changed: true },
      { name: 'Rear', value: String(rear) },
    ],
    state: { arr: [...arr], front: nextFront, rear, size, maxSize, status: 'READY', returnValue: dequeued },
    mutatedNodes: [`q-${nextFront}`],
  });

  const nextSize = size - 1;
  steps.push({
    line: 6,
    description: `Decrement Size to ${nextSize}.`,
    memory: [
      { name: 'Front', value: String(nextFront) },
      { name: 'Rear', value: String(rear) },
      { name: 'Size', value: String(nextSize), changed: true },
    ],
    state: { arr: [...arr], front: nextFront, rear, size: nextSize, maxSize, status: 'DEQUEUED', returnValue: dequeued },
    activeNodes: [`q-${nextFront}`, `q-${rear}`],
    output: `Dequeued ${dequeued} -> Front = ${nextFront}, Size = ${nextSize}`,
  });

  steps.push({
    line: 7,
    description: `Return ${dequeued} in O(1) time.`,
    memory: [
      { name: 'Return', value: String(dequeued) },
      { name: 'Front', value: String(nextFront) },
      { name: 'Size', value: String(nextSize) },
    ],
    state: { arr: [...arr], front: nextFront, rear, size: nextSize, maxSize, status: 'DEQUEUED', returnValue: dequeued },
    activeNodes: [`q-${nextFront}`, `q-${rear}`],
    output: `Dequeued ${dequeued} -> Front = ${nextFront}, Size = ${nextSize}`,
  });

  return steps;
}
