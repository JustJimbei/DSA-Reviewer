'use client';

import { useState } from 'react';
import ExecutionStepper from '@/components/ExecutionStepper';
import {
  QUEUE_DEQUEUE_CODE,
  QUEUE_ENQUEUE_CODE,
  STACK_POP_CODE,
  STACK_PUSH_CODE,
  traceCircularDequeue,
  traceCircularEnqueue,
  traceStackPop,
  traceStackPush,
  type CircularQueueTraceState,
  type StackTraceState,
} from '@/lib/dsa/linear';
import type { ExecutionStep } from '@/lib/dsa/types';

type LinearMode = 'stack' | 'circular-queue' | 'circular-linked';

export default function Module01LinearStudio() {
  const [mode, setMode] = useState<LinearMode>('stack');
  const [inputVal, setInputVal] = useState('42');

  // Stack state
  const [stackArr, setStackArr] = useState<(string | number | null)[]>([12, 24, null, null, null]);
  const [top, setTop] = useState(1);
  const stackMax = 5;

  // Circular Queue state
  const [queueArr, setQueueArr] = useState<(string | number | null)[]>([null, 'A', 'B', 'C', null, null]);
  const [front, setFront] = useState(1);
  const [rear, setRear] = useState(3);
  const [qSize, setQSize] = useState(3);
  const qMax = 6;

  // Stepper state
  const [stackOp, setStackOp] = useState<'push' | 'pop'>('push');
  const [queueOp, setQueueOp] = useState<'enqueue' | 'dequeue'>('enqueue');
  const [stackSteps, setStackSteps] = useState<ExecutionStep<StackTraceState>[]>(() =>
    traceStackPush([12, 24, null, null, null], 1, 5, '42')
  );
  const [queueSteps, setQueueSteps] = useState<ExecutionStep<CircularQueueTraceState>[]>(() =>
    traceCircularEnqueue([null, 'A', 'B', 'C', null, null], 1, 3, 3, 6, 'D')
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [autoRun, setAutoRun] = useState(false);

  const handleStackPush = () => {
    const val = inputVal.trim() || '99';
    const nextSteps = traceStackPush(stackArr, top, stackMax, val);
    setStackOp('push');
    setStackSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    const last = nextSteps[nextSteps.length - 1].state;
    setStackArr(last.stack);
    setTop(last.top);
  };

  const handleStackPop = () => {
    const nextSteps = traceStackPop(stackArr, top, stackMax);
    setStackOp('pop');
    setStackSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    const last = nextSteps[nextSteps.length - 1].state;
    setStackArr(last.stack);
    setTop(last.top);
  };

  const handleQueueEnqueue = () => {
    const val = inputVal.trim() || 'X';
    const nextSteps = traceCircularEnqueue(queueArr, front, rear, qSize, qMax, val);
    setQueueOp('enqueue');
    setQueueSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    const last = nextSteps[nextSteps.length - 1].state;
    setQueueArr(last.arr);
    setFront(last.front);
    setRear(last.rear);
    setQSize(last.size);
  };

  const handleQueueDequeue = () => {
    const nextSteps = traceCircularDequeue(queueArr, front, rear, qSize, qMax);
    setQueueOp('dequeue');
    setQueueSteps(nextSteps);
    setStepIdx(0);
    setAutoRun(false);
    const last = nextSteps[nextSteps.length - 1].state;
    setQueueArr(last.arr);
    setFront(last.front);
    setRear(last.rear);
    setQSize(last.size);
  };

  const activeStackSnap = stackSteps[Math.min(stepIdx, stackSteps.length - 1)]?.state;
  const activeQueueSnap = queueSteps[Math.min(stepIdx, queueSteps.length - 1)]?.state;

  // Extract ordered items for circular linked list visualization
  const linkedItems: (string | number)[] = [];
  if (activeQueueSnap) {
    for (let k = 0; k < activeQueueSnap.size; k++) {
      const idx = (activeQueueSnap.front + k) % activeQueueSnap.maxSize;
      const item = activeQueueSnap.arr[idx];
      if (item !== null) linkedItems.push(item);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Part 1: Structural Visualizer */}
      <div className="flex flex-col border border-[#0A0A0A] bg-[#FFFFFF] lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A0A0A] bg-[#0A0A0A] px-3 py-2 text-[#FFFFFF]">
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-[0.1em]">
            01 // STRUCTURAL VISUALIZER
          </span>
          <span className="font-mono-code text-[11px] text-[#E2A418] uppercase">
            {mode === 'stack' ? 'LIFO ARRAY STACK' : mode === 'circular-queue' ? 'CIRCULAR RING QUEUE' : 'LAST->NEXT LINKED'}
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap border-b border-[#0A0A0A] bg-[#D6D6D6]">
          {(
            [
              { id: 'stack', label: '[ STACK LIFO ]' },
              { id: 'circular-queue', label: '[ CIRCULAR QUEUE ]' },
              { id: 'circular-linked', label: '[ LAST->NEXT LINKED ]' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className={`border-r border-[#0A0A0A] px-3 py-2 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-[#C81010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Interactive Mutation Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#0A0A0A] bg-[#FFFFFF] p-3">
          <label htmlFor="m1-input" className="font-mono-code text-xs font-bold uppercase">
            VALUE X:
          </label>
          <input
            id="m1-input"
            type="text"
            maxLength={6}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-20 border border-[#0A0A0A] bg-[#FFFFFF] px-2 py-1 font-mono-code text-xs font-bold focus:border-[#C81010] focus:outline-none"
          />
          {mode === 'stack' ? (
            <>
              <button
                type="button"
                onClick={handleStackPush}
                className="btn-snap-red px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
              >
                [ PUSH(X) ]
              </button>
              <button
                type="button"
                onClick={handleStackPop}
                className="btn-snap px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
              >
                [ POP() ]
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleQueueEnqueue}
                className="btn-snap-red px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
              >
                [ ENQUEUE(X) ]
              </button>
              <button
                type="button"
                onClick={handleQueueDequeue}
                className="btn-snap px-3 py-1.5 font-mono-code text-[11px] font-bold uppercase whitespace-nowrap shrink-0 cursor-pointer"
              >
                [ DEQUEUE() ]
              </button>
            </>
          )}
        </div>

        {/* Diagram Stage */}
        <div
          className="flex flex-1 flex-col items-center justify-center bg-[#F4F4F4] p-6 min-h-[300px]"
          data-testid="visualizer-stage-01"
        >
          {mode === 'stack' && activeStackSnap && (
            <div className="w-full max-w-sm">
              <div className="mb-3 flex items-center justify-between font-mono-code text-xs font-bold">
                <span>TOP INDEX: {activeStackSnap.top}</span>
                <span>MAX_SIZE: {activeStackSnap.maxSize}</span>
              </div>
              <div className="flex flex-col-reverse border border-[#0A0A0A] bg-[#FFFFFF]">
                {activeStackSnap.stack.map((val, idx) => {
                  const isTop = idx === activeStackSnap.top;
                  const isMutated =
                    stackSteps[Math.min(stepIdx, stackSteps.length - 1)]?.mutatedNodes?.includes(
                      `slot-${idx}`
                    );
                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-12 items-center border-t border-[#0A0A0A] first:border-b-0 transition-colors ${
                        isMutated
                          ? 'bg-[#E2A418] text-[#0A0A0A]'
                          : isTop
                          ? 'bg-[#C81010] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#0A0A0A]'
                      }`}
                    >
                      <div className="col-span-3 border-r border-[#0A0A0A] px-2 py-2.5 font-mono-code text-xs font-bold tabular-nums">
                        [{idx}]
                      </div>
                      <div className="col-span-5 px-3 py-2.5 font-mono-code text-sm font-bold">
                        {val === null ? '—' : String(val)}
                      </div>
                      <div className="col-span-4 px-2 py-2.5 text-right font-mono-code text-[10px] font-bold uppercase">
                        {isTop ? '<- TOP' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
              {activeStackSnap.top === -1 && (
                <div className="mt-2 border border-[#0A0A0A] bg-[#0A0A0A] px-2 py-1 text-center font-mono-code text-xs text-[#E2A418]">
                  Top == -1 (Stack Empty)
                </div>
              )}
            </div>
          )}

          {mode === 'circular-queue' && activeQueueSnap && (
            <div className="w-full flex flex-col items-center">
              <svg viewBox="0 0 280 240" className="w-full max-w-[280px] h-auto">
                <circle
                  cx="140"
                  cy="120"
                  r="78"
                  fill="none"
                  stroke="#0A0A0A"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                {activeQueueSnap.arr.map((val, idx) => {
                  const angle = (idx / activeQueueSnap.maxSize) * Math.PI * 2 - Math.PI / 2;
                  const cx = 140 + Math.cos(angle) * 78;
                  const cy = 120 + Math.sin(angle) * 78;
                  const isFront = idx === activeQueueSnap.front && activeQueueSnap.size > 0;
                  const isRear = idx === activeQueueSnap.rear && activeQueueSnap.size > 0;
                  const isMut =
                    queueSteps[Math.min(stepIdx, queueSteps.length - 1)]?.mutatedNodes?.includes(
                      `q-${idx}`
                    );

                  const fill = isMut
                    ? '#E2A418'
                    : isFront
                    ? '#C81010'
                    : isRear
                    ? '#0A0A0A'
                    : '#FFFFFF';
                  const textFill =
                    isFront && !isMut ? '#FFFFFF' : isRear && !isMut ? '#FFFFFF' : '#0A0A0A';

                  return (
                    <g key={idx}>
                      <rect
                        x={cx - 22}
                        y={cy - 18}
                        width="44"
                        height="36"
                        fill={fill}
                        stroke="#0A0A0A"
                        strokeWidth="1.5"
                      />
                      <text
                        x={cx}
                        y={cy - 4}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="monospace"
                        fill={textFill}
                        opacity="0.75"
                      >
                        [{idx}]
                      </text>
                      <text
                        x={cx}
                        y={cy + 10}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="bold"
                        fontFamily="monospace"
                        fill={textFill}
                      >
                        {val === null ? '∅' : String(val)}
                      </text>
                    </g>
                  );
                })}
                <text
                  x="140"
                  y="115"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="bold"
                  fontFamily="monospace"
                  fill="#0A0A0A"
                >
                  SIZE = {activeQueueSnap.size}/{activeQueueSnap.maxSize}
                </text>
                <text
                  x="140"
                  y="132"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fill="#C81010"
                >
                  F:{activeQueueSnap.front} R:{activeQueueSnap.rear}
                </text>
              </svg>
              <div className="mt-2 flex flex-wrap gap-3 font-mono-code text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 bg-[#C81010] border border-[#0A0A0A]" /> FRONT ({activeQueueSnap.front})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 bg-[#0A0A0A]" /> REAR ({activeQueueSnap.rear})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 bg-[#E2A418] border border-[#0A0A0A]" /> MUTATED
                </span>
              </div>
            </div>
          )}

          {mode === 'circular-linked' && (
            <div className="w-full space-y-4">
              <div className="border border-[#0A0A0A] bg-[#FFFFFF] p-3 font-mono-code text-xs">
                Single <span className="bg-[#E2A418] px-1 font-bold">Last</span> pointer accesses both Rear (Last) and Front (<span className="text-[#C81010] font-bold">Last-&gt;Next</span>) in O(1).
              </div>
              {linkedItems.length === 0 ? (
                <div className="border border-[#0A0A0A] bg-[#0A0A0A] p-4 text-center font-mono-code text-xs text-[#FFFFFF]">
                  Last = NULL (Circular Linked Queue Empty)
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {linkedItems.map((val, i) => {
                    const isFront = i === 0;
                    const isLast = i === linkedItems.length - 1;
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <div
                          className={`border border-[#0A0A0A] px-3 py-2 font-mono-code text-xs font-bold ${
                            isFront
                              ? 'bg-[#C81010] text-[#FFFFFF]'
                              : isLast
                              ? 'bg-[#E2A418] text-[#0A0A0A]'
                              : 'bg-[#FFFFFF] text-[#0A0A0A]'
                          }`}
                        >
                          <div className="text-[9px] uppercase opacity-80">
                            {isFront ? 'LAST->NEXT (FRONT)' : isLast ? 'LAST (REAR)' : 'NODE'}
                          </div>
                          <div className="text-sm">{String(val)}</div>
                        </div>
                        <span className="font-mono-code text-sm font-bold">-&gt;</span>
                      </div>
                    );
                  })}
                  <span className="border border-[#0A0A0A] bg-[#0A0A0A] px-2 py-1 font-mono-code text-[10px] font-bold text-[#FFFFFF]">
                    LOOP TO FRONT
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Part 2: Execution Stepper */}
      <div className="lg:col-span-6">
        {mode === 'stack' ? (
          <ExecutionStepper
            title={stackOp === 'push' ? 'STACK PUSH(X)' : 'STACK POP()'}
            codeLines={stackOp === 'push' ? STACK_PUSH_CODE : STACK_POP_CODE}
            steps={stackSteps}
            stepIndex={stepIdx}
            onStepChange={setStepIdx}
            isAutoRunning={autoRun}
            onToggleAutoRun={() => setAutoRun((v) => !v)}
          />
        ) : (
          <ExecutionStepper
            title={queueOp === 'enqueue' ? 'CIRCULAR ENQUEUE(X)' : 'CIRCULAR DEQUEUE()'}
            codeLines={queueOp === 'enqueue' ? QUEUE_ENQUEUE_CODE : QUEUE_DEQUEUE_CODE}
            steps={queueSteps}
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
