import test from 'node:test';
import assert from 'node:assert/strict';

import {
  traceStackPush,
  traceStackPop,
  traceCircularEnqueue,
  traceCircularDequeue,
} from './linear.ts';
import {
  DEFAULT_BINARY_TREE,
  SLIDE_EXPRESSION_TREE,
  toOneIndexedArray,
  skewedArraySlotsNeeded,
  traceBinaryTraversal,
  getExpressionNotations,
} from './trees.ts';
import {
  DEFAULT_BST_VALUES,
  buildBstFromValues,
  bstInOrderValues,
  traceBstFind,
  traceBstInsert,
  traceBstRemove,
} from './bst.ts';
import {
  buildDefaultThreadedTree,
  traceThreadedInOrder,
  SLIDE_HUFFMAN_DATASET,
  traceHuffmanBuild,
  encodeHuffmanString,
  decodeHuffmanBits,
  hasPrefixProperty,
} from './huffman.ts';
import {
  DEFAULT_TRIE_WORDS,
  buildTrieStructure,
  findPrefixMatches,
  computeStorageComparison,
  traceTrieFind,
} from './trie.ts';
import {
  DEFAULT_MIN_HEAP,
  traceHeapInsert,
  traceHeapDeleteRoot,
} from './heap.ts';
import {
  SLIDE_GRAPH_5,
  SLIDE_TRAVERSAL_GRAPH,
  SLIDE_EULER_GRAPH,
  buildAdjacencyMatrix,
  computeGraphMetrics,
  traceGraphDFS,
  traceGraphBFS,
  traceEulerCircuit,
} from './graphs.ts';
import { CURRICULUM_MODULES } from '../curriculum.ts';
import { runCppPlayground } from '../cpp-runner.ts';

test('Module 01: Stack Push/Pop and Circular Queue Wrap-Around', () => {
  const pushSteps = traceStackPush([10, 20, null, null], 1, 4, 30);
  const lastPush = pushSteps[pushSteps.length - 1];
  assert.equal(lastPush.state.top, 2);
  assert.equal(lastPush.state.stack[2], 30);

  const overflowSteps = traceStackPush([10, 20], 1, 2, 99);
  assert.equal(overflowSteps[overflowSteps.length - 1].state.status, 'OVERFLOW');

  const popSteps = traceStackPop([10, 20, null], 1, 3);
  assert.equal(popSteps[popSteps.length - 1].state.top, 0);
  assert.equal(popSteps[popSteps.length - 1].state.returnValue, 20);

  // Circular wrap-around: Front=2, Rear=3, Size=2, Max=4 -> Enqueue wraps Rear to 0
  const enqSteps = traceCircularEnqueue([null, null, 'A', 'B'], 2, 3, 2, 4, 'C');
  const enqFinal = enqSteps[enqSteps.length - 1].state;
  assert.equal(enqFinal.rear, 0);
  assert.equal(enqFinal.arr[0], 'C');
  assert.equal(enqFinal.size, 3);

  const deqSteps = traceCircularDequeue(['C', null, 'A', 'B'], 2, 0, 3, 4);
  const deqFinal = deqSteps[deqSteps.length - 1].state;
  assert.equal(deqFinal.returnValue, 'A');
  assert.equal(deqFinal.front, 3);
  assert.equal(deqFinal.size, 2);
});

test('Module 02: Binary Tree Array Mapping, Traversals & Expression Tree', () => {
  const arr = toOneIndexedArray(DEFAULT_BINARY_TREE);
  assert.equal(arr[1], 'A');
  assert.equal(arr[2], 'B');
  assert.equal(arr[3], 'C');
  assert.equal(skewedArraySlotsNeeded(4), 15);

  const pre = traceBinaryTraversal(DEFAULT_BINARY_TREE, 'preorder');
  assert.deepEqual(pre[pre.length - 1].state.visited, ['A', 'B', 'D', 'G', 'H', 'E', 'I', 'C', 'F', 'J']);

  const ino = traceBinaryTraversal(DEFAULT_BINARY_TREE, 'inorder');
  assert.deepEqual(ino[ino.length - 1].state.visited, ['G', 'D', 'H', 'B', 'E', 'I', 'A', 'F', 'J', 'C']);

  const level = traceBinaryTraversal(DEFAULT_BINARY_TREE, 'levelorder');
  assert.deepEqual(level[level.length - 1].state.visited, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']);

  const expr = getExpressionNotations(SLIDE_EXPRESSION_TREE);
  assert.equal(expr.prefix, '/ * + a b - c d + e f');
  assert.equal(expr.postfix, 'a b + c d - * e f + /');
  assert.equal(expr.value, 5); // ((2+3)*(9-4))/(1+4) = 25/5 = 5
});

test('Module 03: BST Find, Insert & 3-Case Remove', () => {
  const root = buildBstFromValues(DEFAULT_BST_VALUES);
  assert.deepEqual(bstInOrderValues(root), [4, 8, 10, 13, 15, 20]);

  const found = traceBstFind(root, 13);
  assert.ok(found[found.length - 1].state.resultMessage.includes('FOUND 13'));

  const ins = traceBstInsert(root, 14);
  assert.deepEqual(bstInOrderValues(ins[ins.length - 1].state.tree), [4, 8, 10, 13, 14, 15, 20]);

  // Case 3 removal of root 10 using rightMin (13)
  const rem = traceBstRemove(root, 10, 'rightMin');
  const afterTree = rem[rem.length - 1].state.tree;
  assert.equal(afterTree?.value, 13);
  assert.deepEqual(bstInOrderValues(afterTree), [4, 8, 13, 15, 20]);
});

test('Module 04: Threaded Binary Tree & Huffman Coding', () => {
  const threaded = buildDefaultThreadedTree();
  assert.equal(threaded.totalLinks, 14);
  assert.equal(threaded.reclaimedNullLinks, 8);

  const thSteps = traceThreadedInOrder();
  assert.deepEqual(thSteps[thSteps.length - 1].state.visited, [20, 30, 40, 45, 50, 60, 65]);

  const hSteps = traceHuffmanBuild(SLIDE_HUFFMAN_DATASET);
  const finalH = hSteps[hSteps.length - 1].state;
  const codes = finalH.codeTable;
  assert.equal(hasPrefixProperty(Object.values(codes)), true);

  const encoded = encodeHuffmanString(codes, 'BADDEED');
  assert.equal(encoded.unknownChars.length, 0);
  const decoded = decodeHuffmanBits(finalH.forest[0], encoded.encoded);
  assert.equal(decoded.decoded, 'BADDEED');
});

test('Module 05: Tries, Compact Tries, PATRICIA & Storage Comparison', () => {
  const nonCompact = buildTrieStructure(DEFAULT_TRIE_WORDS, 'non-compact');
  const compact = buildTrieStructure(DEFAULT_TRIE_WORDS, 'compact');
  const patricia = buildTrieStructure(DEFAULT_TRIE_WORDS, 'patricia');

  assert.ok(Object.keys(compact.nodes).length < Object.keys(nonCompact.nodes).length);
  assert.ok(Object.keys(patricia.nodes).length <= Object.keys(compact.nodes).length);

  assert.deepEqual(findPrefixMatches(DEFAULT_TRIE_WORDS, 'BI'), ['BIG', 'BIGGER', 'BILL']);
  const cmp = computeStorageComparison(DEFAULT_TRIE_WORDS);
  assert.equal(cmp.arraySlotsPerNode, 27);

  const findBill = traceTrieFind(DEFAULT_TRIE_WORDS, 'BILL');
  assert.equal(findBill[findBill.length - 1].state.foundExact, true);
  const findBi = traceTrieFind(DEFAULT_TRIE_WORDS, 'BI');
  assert.equal(findBi[findBi.length - 1].state.foundExact, false);
});

test('Module 06: 1-Indexed Min-Heap Insert & DeleteMin', () => {
  const ins = traceHeapInsert(DEFAULT_MIN_HEAP, 2, 'min');
  const afterIns = ins[ins.length - 1].state.array;
  assert.equal(afterIns[0], null);
  assert.equal(afterIns[1], 2);

  const del = traceHeapDeleteRoot(DEFAULT_MIN_HEAP, 'min');
  const afterDel = del[del.length - 1].state;
  assert.equal(afterDel.returnedValue, 4);
  assert.equal(afterDel.array[1], 6);
});

test('Modules 07 & 08: Graphs, Traversals & Euler Circuit Splicing', () => {
  const mat = buildAdjacencyMatrix(SLIDE_GRAPH_5);
  assert.equal(mat.length, 5);
  assert.equal(mat[0][1], 1); // edge 1-2

  const metrics = computeGraphMetrics(SLIDE_GRAPH_5);
  assert.equal(metrics.sumDegrees, 2 * SLIDE_GRAPH_5.edges.length);
  assert.equal(metrics.maxEdges, 10);

  const dfsSteps = traceGraphDFS(SLIDE_TRAVERSAL_GRAPH, '1', true);
  assert.equal(dfsSteps[dfsSteps.length - 1].state.components.length, 2);
  assert.equal(dfsSteps[dfsSteps.length - 1].state.visited.length, 8);

  const bfsSteps = traceGraphBFS(SLIDE_TRAVERSAL_GRAPH, '1', true);
  assert.deepEqual(bfsSteps[bfsSteps.length - 1].state.visited, ['1', '2', '4', '5', '6', '3', '7', '8']);

  const eulerSteps = traceEulerCircuit(SLIDE_EULER_GRAPH, 'A');
  const circuit = eulerSteps[eulerSteps.length - 1].state.splicedCircuit;
  assert.deepEqual(circuit, ['A', 'C', 'D', 'E', 'C', 'B', 'A']);
});

test('All 8 Curriculum Starter Playgrounds Compile & Pass C++17 Harnesses', async () => {
  assert.equal(CURRICULUM_MODULES.length, 8);
  for (const mod of CURRICULUM_MODULES) {
    const res = await runCppPlayground(mod.playground.starterCode, mod.playground.testHarness);
    assert.equal(
      res.passed,
      true,
      `Module ${mod.id} C++17 playground failed: ${res.error} (line ${res.errorLine})`
    );
  }
});

test('C++17 Sandbox Blocks Unsafe Calls & Reports Exact Error Line', async () => {
  const blockedHeader = await runCppPlayground('#include <fstream>\nint f() { return 1; }', '');
  assert.equal(blockedHeader.passed, false);
  assert.match(blockedHeader.error ?? '', /not permitted/i);

  const blockedCall = await runCppPlayground('int f() { return system("id"); }', '');
  assert.equal(blockedCall.passed, false);
  assert.match(blockedCall.error ?? '', /blocked/i);

  const syntaxErr = await runCppPlayground('int ok = 1;\nint broken = ;\n', '');
  assert.equal(syntaxErr.passed, false);
  assert.equal(syntaxErr.errorLine, 2);
});

