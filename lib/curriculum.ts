import type { ModuleMetadata } from './dsa/types';

export const CURRICULUM_MODULES: ModuleMetadata[] = [
  {
    id: '01',
    slug: 'module-01',
    codeName: 'LINEAR_ADT // STACK_QUEUE',
    title: 'Stacks & Queues (Linear ADTs)',
    subtitle: 'LIFO Stacks, FIFO Circular Arrays, Chain & Circular Linked Queues',
    emblemStage: 0,
    summary:
      'Linear abstract data types constrain insertion and removal ends to guarantee constant-time O(1) operations. Stacks enforce Last-In-First-Out (LIFO) discipline via Push and Pop at a single Top index, powering expression evaluation, syntax parsing, backtracking, and compile-time call frames. Queues enforce First-In-First-Out (FIFO) discipline across Front and Rear pointers; Circular Arrays reclaim vacated front slots via modulo arithmetic while tracking Size to disambiguate full from empty states.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Array Stack Overflow Guard: Push(X) succeeds only while Top < Max_size - 1; Pop() succeeds only while Top > -1.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Circular Wrap-Around: Advance indices with Idx = (Idx + 1) % Max_Size; track Size explicitly so Front == Rear does not confuse full with empty.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Circular Linked Queue: Maintain only a single Last pointer (Front = Last->Next) to achieve O(1) Enqueue and Dequeue without traversing.',
      },
    ],
    complexityRows: [
      { operation: 'Stack Push / Pop (Array & Linked)', time: 'O(1)', space: 'O(N)', note: 'Single Top mutation; array fixed capacity' },
      { operation: 'Circular Array Enqueue / Dequeue', time: 'O(1)', space: 'O(Max_Size)', note: 'No element shifting required' },
      { operation: 'Circular Linked Queue Enqueue / Dequeue', time: 'O(1)', space: 'O(N)', note: 'Uses Last and Last->Next pointers' },
    ],
    tokenCallouts: [
      {
        token: 'Top < Max_size - 1',
        title: 'Zero-Indexed Overflow Boundary',
        explanation: 'In a 0-indexed array of Max_size elements, valid slots span 0..Max_size-1. Incrementing Top when Top == Max_size-1 writes out of bounds.',
      },
      {
        token: '(Rear + 1) % Max_Size',
        title: 'Modulo Ring Arithmetic',
        explanation: 'Maps linear array indices onto a ring buffer so advancing past index Max_Size - 1 wraps cleanly back to slot 0 in O(1).',
      },
      {
        token: 'Last->Next',
        title: 'Circular Linked Front Pointer',
        explanation: 'By linking the rear node back to the front node, storing only Last gives O(1) access to both Enqueue (after Last) and Dequeue (Last->Next).',
      },
    ],
    playground: {
      title: 'Circular Array Queue Buffer',
      instructions:
        'Implement CircularQueue::enqueue(int x) and CircularQueue::dequeue() in C++17 using modulo wrap-around and size tracking.',
      starterCode: `class CircularQueue {
  int maxSize;
  vector<int> arr;
  int front;
  int rear;
  int size;

public:
  CircularQueue(int cap)
      : maxSize(cap), arr(cap, 0), front(0), rear(cap - 1), size(0) {}

  string enqueue(int x) {
    if (size == maxSize) return "FULL";
    rear = (rear + 1) % maxSize;
    arr[rear] = x;
    size += 1;
    return "OK";
  }

  string dequeue() {
    if (size == 0) return "EMPTY";
    int val = arr[front];
    front = (front + 1) % maxSize;
    size -= 1;
    return to_string(val);
  }
};`,
      hint: 'Check size == maxSize before wrapping rear with (rear + 1) % maxSize; check size == 0 before wrapping front and returning to_string(val).',
      testHarness: `CircularQueue q(3);
assertEq(q.enqueue(10), string("OK"), "enqueue 10");
assertEq(q.enqueue(20), string("OK"), "enqueue 20");
assertEq(q.dequeue(), string("10"), "dequeue 10");
assertEq(q.enqueue(30), string("OK"), "enqueue 30");
assertEq(q.enqueue(40), string("OK"), "wrap-around enqueue 40");
assertEq(q.enqueue(50), string("FULL"), "reject when full");
assertEq(q.dequeue(), string("20"), "dequeue 20");
assertEq(q.dequeue(), string("30"), "dequeue 30");
assertEq(q.dequeue(), string("40"), "dequeue 40");
assertEq(q.dequeue(), string("EMPTY"), "empty check");
cout << "CircularQueue verified across wrap-around boundary." << endl;`,
    },
    challenges: [
      {
        id: 'm1-c1',
        title: 'Circular Queue Wrap-Around & Full Guard',
        prompt: 'A circular array queue has Max_Size = 5, Front = 3, Rear = 2, and Size = 5. What happens if we omit the Size check and rely solely on Front == (Rear + 1) % Max_Size after one more Enqueue?',
        codeLines: [
          '1: Rear = (Rear + 1) % 5; // (2 + 1) % 5 = 3',
          '2: Queue[Rear] = 99;',
          '3: if (Front == Rear) return "Empty?";',
        ],
        highlightLine: 1,
        options: [
          { id: 'a', label: 'Slot 3 is overwritten and Front == Rear collides with the empty condition' },
          { id: 'b', label: 'Modulo arithmetic automatically doubles Max_Size to 10' },
          { id: 'c', label: 'Dequeue returns 99 first because Rear equals Front' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! At Line 1, (2 + 1) % 5 wraps Rear onto Front (3), overwriting Queue[3] and making Front == Rear indistinguishable from an empty queue without Size or a sacrificial blank slot.',
          b: 'Incorrect. Fixed arrays do not auto-resize on modulo wrap; Line 1 evaluates directly to index 3 and overwrites Queue[3].',
          c: 'Incorrect. Overwriting Queue[3] corrupts the oldest element before any Dequeue runs, and Size was never updated.',
        },
      },
      {
        id: 'm1-c2',
        title: 'LIFO Stack Overflow Boundary',
        prompt: 'An array stack has Max_size = 4 and currently holds [12, 24, 36, 48] with Top = 3. Which condition correctly blocks overflow in Push(int X)?',
        codeLines: [
          '1: string Push(int X) {',
          '2:   if ( /* GUARD */ ) { Stack[++Top] = X; return "OK"; }',
          '3:   else return "OVERFLOW";',
          '4: }',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: 'Top <= Max_size - 1' },
          { id: 'b', label: 'Top < Max_size - 1' },
          { id: 'c', label: 'Top < Max_size' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. With Top = 3 and Max_size = 4, Top <= 3 passes and increments Top to 4, writing past the end of Stack[0..3].',
          b: 'Correct! Top < Max_size - 1 evaluates 3 < 3 -> false at Line 2, triggering the Line 3 overflow branch cleanly.',
          c: 'Incorrect. Top < 4 passes when Top == 3, causing Stack[4] out-of-bounds access.',
        },
      },
    ],
  },
  {
    id: '02',
    slug: 'module-02',
    codeName: 'HIERARCHY // BINARY_TREES',
    title: 'Trees & Binary Tree Traversals',
    subtitle: 'Height Bounds, 1-Indexed Arrays, Traversals & Expression Trees',
    emblemStage: 1,
    summary:
      'Trees model hierarchical data where every node except the root (level 1) has a unique parent. A binary tree of height h contains between h and 2^h - 1 nodes, bounding height to log2(n + 1) <= h <= n. Complete binary trees map cleanly onto 1-indexed arrays via parent = floor(i / 2), left = 2i, and right = 2i + 1, whereas right-skewed trees waste up to 2^n slots—motivating linked BinaryTreeNode structures and four canonical traversals.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Binary Tree Bounds: For root at level 1 and height h, h <= n <= 2^h - 1, giving ceil(log2(n + 1)) <= h <= n.',
      },
      {
        tag: '[KEY RULE]',
        rule: '1-Indexed Array Mapping: For node at slot i (root at 1), parent = floor(i / 2), leftChild = 2i, rightChild = 2i + 1.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Inorder Projection Method: Projecting every node vertically onto a horizontal baseline yields the exact Inorder sequence (and infix expression without parentheses).',
      },
    ],
    complexityRows: [
      { operation: 'Preorder / Inorder / Postorder', time: 'O(n)', space: 'O(h)', note: 'Recursion stack depth equals tree height h' },
      { operation: 'Level-Order (FIFO Queue)', time: 'O(n)', space: 'O(w)', note: 'Queue holds max level width w (up to n/2)' },
      { operation: '1-Indexed Array Storage (Skewed)', time: 'O(1) parent', space: 'O(2^n)', note: 'Linked representation uses Theta(n) nodes' },
    ],
    tokenCallouts: [
      {
        token: 'left = 2i, right = 2i + 1',
        title: '1-Indexed Complete Tree Arithmetic',
        explanation: 'Leaving index 0 blank aligns level k into indices [2^(k-1) .. 2^k - 1], allowing parent/child jumps via bit shifts.',
      },
      {
        token: 'Queue.Enqueue(t)',
        title: 'Level-Order FIFO Discipline',
        explanation: 'Visiting each dequeued node and enqueuing left then right visits nodes breadth-first, level by level from root downward.',
      },
      {
        token: '(/ (* (+ a b) (- c d)) (+ e f))',
        title: 'Expression Tree Dual Output',
        explanation: 'Preorder emits prefix (/ * + a b - c d + e f), Postorder emits RPN postfix (a b + c d - * e f + /), and Inorder emits infix.',
      },
    ],
    playground: {
      title: 'Binary Tree Level-Order & Height',
      instructions:
        'Implement vector<char> levelOrder(TreeNode* root) in C++17 returning node values in breadth-first order using std::queue.',
      starterCode: `struct TreeNode {
  char val;
  TreeNode* left;
  TreeNode* right;
};

vector<char> levelOrder(TreeNode* root) {
  vector<char> result;
  if (root == nullptr) return result;
  queue<TreeNode*> q;
  q.push(root);
  while (!q.empty()) {
    TreeNode* curr = q.front();
    q.pop();
    result.push_back(curr->val);
    if (curr->left != nullptr) q.push(curr->left);
    if (curr->right != nullptr) q.push(curr->right);
  }
  return result;
}`,
      hint: 'Push root into std::queue<TreeNode*>, then while (!q.empty()) pop q.front(), append curr->val, and push left then right if non-null.',
      testHarness: `TreeNode nD{'D', nullptr, nullptr};
TreeNode nE{'E', nullptr, nullptr};
TreeNode nF{'F', nullptr, nullptr};
TreeNode nB{'B', &nD, &nE};
TreeNode nC{'C', &nF, nullptr};
TreeNode root{'A', &nB, &nC};

vector<char> expected{'A', 'B', 'C', 'D', 'E', 'F'};
assertEq(levelOrder(&root), expected, "BFS level-order");
assertEq(levelOrder(nullptr), vector<char>{}, "empty tree");
cout << "Level-order traversal verified across 6 nodes." << endl;`,
    },
    challenges: [
      {
        id: 'm2-c1',
        title: 'Right-Skewed Array Space Explosion',
        prompt: 'A right-skewed binary tree has n = 4 nodes (a -> b -> c -> d, each attached strictly as the right child). What 1-indexed array slot holds node d?',
        codeLines: [
          '1: a -> slot 1',
          '2: b = right(a) -> slot 2*1 + 1 = 3',
          '3: c = right(b) -> slot 2*3 + 1 = 7',
          '4: d = right(c) -> slot ???',
        ],
        highlightLine: 4,
        options: [
          { id: 'a', label: 'Slot 4 (because there are 4 nodes)' },
          { id: 'b', label: 'Slot 15 (= 2^4 - 1)' },
          { id: 'c', label: 'Slot 14 (= 2*7)' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. Dense packing breaks the 2i + 1 invariant whenever left subtrees are missing.',
          b: 'Correct! At Line 4, 2 * 7 + 1 = 15 (2^n - 1), leaving 11 unused gap slots in the array.',
          c: 'Incorrect. 2 * 7 = 14 is the left child slot; right children map to 2i + 1.',
        },
      },
      {
        id: 'm2-c2',
        title: 'Expression Tree Postfix Emission',
        prompt: 'Given the expression tree rooted at / with left subtree (* (+ a b) (- c d)) and right subtree (+ e f), which traversal produces a b + c d - * e f + / ?',
        codeLines: [
          '1: traverse(node->left);',
          '2: traverse(node->right);',
          '3: emit(node->label);',
        ],
        highlightLine: 3,
        options: [
          { id: 'a', label: 'Preorder' },
          { id: 'b', label: 'Inorder' },
          { id: 'c', label: 'Postorder' },
        ],
        correctId: 'c',
        lineFeedback: {
          a: 'Incorrect. Preorder emits the operator at Line 1 before children, producing / * + a b - c d + e f.',
          b: 'Incorrect. Inorder emits the operator between left and right subtrees.',
          c: 'Correct! Visiting Left (Line 1), Right (Line 2), then Root (Line 3) emits operator-after-operands Postfix (RPN).',
        },
      },
    ],
  },
  {
    id: '03',
    slug: 'module-03',
    codeName: 'SEARCH // BINARY_SEARCH_TREE',
    title: 'Binary Search Trees (BST)',
    subtitle: 'Ordering Invariant, Find/Insert/Remove (3 Cases) & Skew Pathologies',
    emblemStage: 1,
    summary:
      'A Binary Search Tree enforces a strict recursive ordering invariant: every node holds a unique key greater than all keys in its left subtree and less than all keys in its right subtree. Each comparison eliminates half of a balanced tree, yielding O(log N) operations—yet sorted input or asymmetric two-child deletions degrade the BST toward an O(N) linked list.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'BST Invariant: Unique keys where Left subtree keys < Root < Right subtree keys recursively at every node.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Two-Child Removal (Case 3): Replace target X only with FindMax(T->Left) or FindMin(T->Right) — that replacement node can never itself have two children.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Sorted-Input & Removal Skew: Inserting pre-sorted keys builds a degenerate chain in O(n^2) time with O(n) Find; always picking the same replacement side skews height over repeated deletions.',
      },
    ],
    complexityRows: [
      { operation: 'Find / Insert / Remove (Balanced)', time: 'O(log n)', space: 'O(log n)', note: 'Each comparison halves search space' },
      { operation: 'Find / Remove (Sorted Skew)', time: 'O(n)', space: 'O(n)', note: 'Degenerates into a unary linked list' },
      { operation: 'Build BST from n Sorted Keys', time: 'O(n^2)', space: 'O(n)', note: '1 + 2 + ... + n insertions down spine' },
    ],
    tokenCallouts: [
      {
        token: 'FindMin(T->Right)',
        title: 'In-Order Successor Replacement',
        explanation: 'The smallest value in the right subtree has no left child (otherwise a smaller key exists), making its subsequent removal a trivial Case 1 or Case 2.',
      },
      {
        token: 'X < T->data',
        title: 'Binary Search Branching Predicate',
        explanation: 'Guarantees that if X exists in the tree, it cannot reside in T->Right, pruning half the balanced tree per step.',
      },
      {
        token: 'O(h) Remove',
        title: 'Height-Bounded Deletion',
        explanation: 'Locating X takes at most h steps and locating the replacement leaf/single-child node continues downward along the same path, totaling O(h).',
      },
    ],
    playground: {
      title: 'Recursive BST Search & Validation',
      instructions:
        'Implement bstFind(BstNode* node, int target) and isValidBst(BstNode* node, long long minVal, long long maxVal) in C++17.',
      starterCode: `struct BstNode {
  int val;
  BstNode* left;
  BstNode* right;
};

bool bstFind(BstNode* node, int target) {
  if (node == nullptr) return false;
  if (target < node->val) return bstFind(node->left, target);
  if (target > node->val) return bstFind(node->right, target);
  return true;
}

bool isValidBst(BstNode* node, long long minVal = LLONG_MIN, long long maxVal = LLONG_MAX) {
  if (node == nullptr) return true;
  if (node->val <= minVal || node->val >= maxVal) return false;
  return isValidBst(node->left, minVal, node->val) &&
         isValidBst(node->right, node->val, maxVal);
}`,
      hint: 'Check node == nullptr base case first, branch strictly on target < node->val vs target > node->val, and propagate tight (minVal, maxVal) bounds down subtrees.',
      testHarness: `BstNode n4{4, nullptr, nullptr};
BstNode n13{13, nullptr, nullptr};
BstNode n20{20, nullptr, nullptr};
BstNode n8{8, &n4, nullptr};
BstNode n15{15, &n13, &n20};
BstNode root{10, &n8, &n15};

assertEq(bstFind(&root, 13), true, "find 13");
assertEq(bstFind(&root, 99), false, "missing 99");
assertEq(isValidBst(&root), true, "valid slide BST");

BstNode badChild{12, nullptr, nullptr};
BstNode invalid{10, &badChild, nullptr};
assertEq(isValidBst(&invalid), false, "detect invariant violation");
cout << "BST search & invariant validator passed." << endl;`,
    },
    challenges: [
      {
        id: 'm3-c1',
        title: 'Why Case 3 Replacement Never Has 2 Children',
        prompt: 'When deleting node X with two children, we replace X with FindMin(X->Right). Why is this replacement guaranteed to have at most ONE child?',
        codeLines: [
          '1: Node* rep = FindMin(X->Right);',
          '2: X->data = rep->data;',
          '3: X->Right = Remove(rep->data, X->Right);',
        ],
        highlightLine: 1,
        options: [
          { id: 'a', label: 'Because rep is always a leaf node with zero children' },
          { id: 'b', label: 'Because if rep had a left child, that child would be smaller, contradicting rep being the minimum' },
          { id: 'c', label: 'Because Remove deletes the entire right subtree first' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. rep can still have a right child (for instance, when deleting root 10 and 13 has a right child 14).',
          b: 'Correct! At Line 1, FindMin stops when rep->Left == nullptr, so rep has 0 children or 1 right child — making Line 3 a Case 1 or Case 2 deletion.',
          c: 'Incorrect. Only the single replacement node rep is removed at Line 3, preserving the rest of X->Right.',
        },
      },
      {
        id: 'm3-c2',
        title: 'Sorted Input Time Complexity Trap',
        prompt: 'Inserting keys [1, 2, 3, ..., n] sequentially into an initially empty standard BST results in what total build time?',
        codeLines: [
          '1: for (int i = 1; i <= n; i++)',
          '2:   root = Insert(i, root);',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: 'O(n log n)' },
          { id: 'b', label: 'O(n^2)' },
          { id: 'c', label: 'O(n)' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. O(n log n) only holds when the tree stays balanced (random keys or self-balancing rotations).',
          b: 'Correct! Each sorted insertion walks all i - 1 existing right pointers (1 + 2 + ... + n = O(n^2)), creating a right-skewed chain where Find takes O(n).',
          c: 'Incorrect. Without a tail pointer, Insert(i, root) starts at the root every time.',
        },
      },
    ],
  },
  {
    id: '04',
    slug: 'module-04',
    codeName: 'COMPRESSION // THREADED_HUFFMAN',
    title: 'Threaded Binary Trees & Huffman Coding',
    subtitle: 'Reclaiming Null Links for Iteration & Greedy Prefix-Free Coding',
    emblemStage: 2,
    summary:
      'Every n-node binary tree allocates 2n pointers yet wastes (n + 1) of them as NULL links. Threaded binary trees repurpose those empty links with boolean tag flags into direct in-order predecessor/successor threads for stack-free traversal. In file compression, variable-length codes cut average bit lengths only if they obey the Prefix Property—achieved optimally by Huffman’s greedy bottom-up tree merging.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Null Link Conservation: An n-node binary tree has 2n total links and exactly (n + 1) null links; left threads point to in-order predecessor, right threads to successor.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Prefix Property: No codeword may be a prefix of another codeword—guaranteeing unique bit-stream decoding with zero delimiters.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Huffman Greedy Merge: Repeatedly combine the two smallest-weight trees T1 (0 = left) and T2 (1 = right); symbols live exclusively in external leaves.',
      },
    ],
    complexityRows: [
      { operation: 'Threaded In-Order Traversal', time: 'O(n)', space: 'O(1)', note: 'Zero recursion stack needed' },
      { operation: 'Build Huffman Tree (k symbols)', time: 'O(k log k)', space: 'O(k)', note: '2k - 1 total nodes using min-heap forest' },
      { operation: 'Encode / Decode Message (m bits)', time: 'O(m)', space: 'O(k)', note: 'Bit-by-bit walk root to leaf' },
    ],
    tokenCallouts: [
      {
        token: 'rThread == true',
        title: 'Thread vs Child Disambiguation Flag',
        explanation: 'A boolean flag tells traversal whether right points to a true right subtree (descend to leftmost) or directly to the in-order successor.',
      },
      {
        token: '0 = Left, 1 = Right',
        title: 'Prefix-Free Leaf Addressing',
        explanation: 'Because all characters occupy leaves, no path to a symbol can ever continue onward to another symbol.',
      },
      {
        token: 'n + 1 Null Links',
        title: 'Binary Tree Pointer Waste Proof',
        explanation: 'Out of 2n link fields, only n - 1 edges connect child nodes (every node except root has 1 incoming edge), leaving 2n - (n - 1) = n + 1 nulls.',
      },
    ],
    playground: {
      title: 'Huffman Prefix Decoder',
      instructions:
        "Implement string decodeBits(HuffNode* root, const string& bitString) in C++17 by walking '0' -> left and '1' -> right until reaching a leaf symbol.",
      starterCode: `struct HuffNode {
  char symbol;
  HuffNode* left;
  HuffNode* right;
};

string decodeBits(HuffNode* root, const string& bitString) {
  string out;
  HuffNode* curr = root;
  for (char bit : bitString) {
    curr = (bit == '0') ? curr->left : curr->right;
    if (curr->left == nullptr && curr->right == nullptr) {
      out.push_back(curr->symbol);
      curr = root;
    }
  }
  return out;
}`,
      hint: "Move curr left on '0' and right on '1'. Whenever both curr->left and curr->right are nullptr, append curr->symbol and reset curr = root.",
      testHarness: `// Slide Prefix Property codes: A=00, B=10, C=010, D=011, E=111
HuffNode leafA{'A', nullptr, nullptr};
HuffNode leafB{'B', nullptr, nullptr};
HuffNode leafC{'C', nullptr, nullptr};
HuffNode leafD{'D', nullptr, nullptr};
HuffNode leafE{'E', nullptr, nullptr};
HuffNode nCD{'\\0', &leafC, &leafD};
HuffNode nLeft{'\\0', &leafA, &nCD};
HuffNode nRightRight{'\\0', nullptr, &leafE};
HuffNode nRight{'\\0', &leafB, &nRightRight};
HuffNode root{'\\0', &nLeft, &nRight};

string decoded = decodeBits(&root, "1000011011111111011");
assertEq(decoded, string("BADDEED"), "decode BADDEED");
cout << "Decoded bitstream 1000011011111111011 -> " << decoded << endl;`,
    },
    challenges: [
      {
        id: 'm4-c1',
        title: 'Ambiguous Variable-Length Bitstream',
        prompt: 'Using non-prefix codes A=0, B=1, C=00, D=01, E=10, why does the encoded string "0010" fail decoding?',
        codeLines: [
          '1: A = 0   B = 1   C = 00',
          '2: D = 01  E = 10',
          '3: bitstream = "0010"',
        ],
        highlightLine: 3,
        options: [
          { id: 'a', label: 'A (0) is a prefix of C (00) and D (01), so "0010" decodes multiple ways: aaba, aae, ada, cba, or ce' },
          { id: 'b', label: 'Average code length 1.45 exceeds fixed-length 3 bits' },
          { id: 'c', label: 'Binary strings cannot begin with 0 in Huffman coding' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! Violating the Prefix Property makes Lines 1–2 ambiguous: "0010" parses into 5 valid interpretations.',
          b: 'Incorrect. 1.45 bits is shorter than 3 bits, yet completely unusable without unique decodability.',
          c: 'Incorrect. Left branches in Huffman trees are explicitly labeled 0.',
        },
      },
      {
        id: 'm4-c2',
        title: 'Threaded Binary Tree Traversal Jump',
        prompt: 'In an in-order threaded tree of n = 7 nodes, how many link fields total are threads (or terminal nulls at extremes), and what happens when rThread == false?',
        codeLines: [
          '1: if (curr->rThread == true) curr = curr->right;',
          '2: else curr = leftmost(curr->right);',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: '7 links; Line 2 walks directly to curr->right without descending left' },
          { id: 'b', label: '8 links (n + 1); Line 2 enters the right child and walks leftChild pointers until lThread == true' },
          { id: 'c', label: '14 links (2n); Line 2 pushes curr->right onto an auxiliary stack' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. A binary tree of n nodes has n + 1 = 8 null/thread links, and skipping leftmost() misses the smaller keys in curr->right.',
          b: 'Correct! n + 1 = 8 null links are reclaimed, and when rThread == false, Line 2 descends left to find the smallest node in the right subtree.',
          c: 'Incorrect. Threaded trees exist specifically to eliminate the auxiliary stack.',
        },
      },
    ],
  },
  {
    id: '05',
    slug: 'module-05',
    codeName: 'STRINGS // TRIES_PATRICIA',
    title: 'Tries, Compact Tries & PATRICIA',
    subtitle: 'Multi-Way Retrieval, Prefix Queries, de la Briandais Lists & Edge Compression',
    emblemStage: 2,
    summary:
      'A Trie ("retrieval") stores dictionaries of strings over a finite alphabet so keys sharing a prefix hang from a common path, terminating with a unique end marker ($ or \\0). Unlike BSTs, tries natively answer partial-prefix lookups (such as all words starting with BI). To cure sparse array waste and long unary chains, engineers transition from (|Sigma| + 1)-slot arrays to de la Briandais linked lists, Compact Tries, and PATRICIA tries.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Terminal Marker ($): Essential so prefix keys like BIG$ are distinguished from longer keys like BIGGER$ along the same branch.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Array vs. de la Briandais List: Arrays use |Sigma| + 1 pointers per node (27 for A..Z + $) leaving most NIL; linked lists store only (symbol, firstChild, nextSibling).',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Compact vs. PATRICIA: Compact tries trim unary chains leading directly to leaves (yielding n + 1 leaves); PATRICIA collapses internal unary nodes into multi-character edges.',
      },
    ],
    complexityRows: [
      { operation: 'Trie FIND / INSERT / DELETE (key len L)', time: 'O(L)', space: 'O(N * |Sigma|)', note: 'Independent of dictionary size n (array)' },
      { operation: 'de la Briandais Child Lookup', time: 'O(L * |Sigma|)', space: 'O(total chars)', note: 'Scans sibling chain at each depth' },
      { operation: 'Binary PATRICIA Height Bound', time: 'O(L)', space: '2n - 1 nodes', note: 'Internal nodes = leaves - 1; height <= n' },
    ],
    tokenCallouts: [
      {
        token: '|Sigma| + 1 = 27',
        title: 'Array Pointer Slot Count',
        explanation: 'Every array-backed trie node reserves 26 slots for A..Z plus 1 slot for terminal $, resulting in heavy NIL waste for sparse sets.',
      },
      {
        token: 'firstChild / nextSibling',
        title: 'de la Briandais Linked Node',
        explanation: 'Replaces fixed 27-element arrays with a binary-like node pointing down to its first child and sideways to its next sibling.',
      },
      {
        token: 'PATRICIA Collapse',
        title: 'Multi-Character Edge Compression',
        explanation: 'Practical Algorithm to Retrieve Information Coded in Alphanumeric merges internal unary nodes (e.g. B -> I becomes single edge BI).',
      },
    ],
    playground: {
      title: 'Trie Insert & Prefix Retrieval',
      instructions:
        'Implement Trie::insert(const string& word) and Trie::startsWith(const string& prefix) in C++17 returning matching words in sorted order.',
      starterCode: `struct TrieNode {
  map<char, TrieNode*> children;
  bool isWord = false;
};

class Trie {
  TrieNode root;

  void dfs(TrieNode* node, const string& path, vector<string>& results) {
    if (node->isWord) results.push_back(path);
    for (const auto& kv : node->children) {
      dfs(kv.second, path + kv.first, results);
    }
  }

public:
  void insert(const string& word) {
    TrieNode* curr = &root;
    for (char ch : word) {
      if (curr->children.find(ch) == curr->children.end()) {
        curr->children[ch] = new TrieNode();
      }
      curr = curr->children[ch];
    }
    curr->isWord = true;
  }

  vector<string> startsWith(const string& prefix) {
    TrieNode* curr = &root;
    for (char ch : prefix) {
      auto it = curr->children.find(ch);
      if (it == curr->children.end()) return {};
      curr = it->second;
    }
    vector<string> results;
    dfs(curr, prefix, results);
    return results;
  }
};`,
      hint: 'Walk down the trie for each character in prefix; if missing return {}, otherwise DFS over std::map (already sorted alphabetically) collecting words where node->isWord is true.',
      testHarness: `Trie t;
for (const string& w : {"BIG", "BIGGER", "BILL", "GOOD", "GOSH"}) t.insert(w);
vector<string> expBI{"BIG", "BIGGER", "BILL"};
vector<string> expGO{"GOOD", "GOSH"};
assertEq(t.startsWith("BI"), expBI, "prefix BI");
assertEq(t.startsWith("GO"), expGO, "prefix GO");
assertEq(t.startsWith("BAD"), vector<string>{}, "missing prefix BAD");
cout << "Prefix BI matched " << t.startsWith("BI").size() << " words." << endl;`,
    },
    challenges: [
      {
        id: 'm5-c1',
        title: 'Array Space vs. de la Briandais Nodes',
        prompt: 'In an array-based trie over {A..Z} plus terminal "$" storing just "BIG" and "GOO", why are most allocated pointer slots NIL?',
        codeLines: [
          '1: TrieNode** root = new TrieNode*[27](); // A..Z + $',
          "2: root['B' - 'A'] = node_I; root['G' - 'A'] = node_O;",
          '3: // 25 other pointers in root are nullptr',
        ],
        highlightLine: 1,
        options: [
          { id: 'a', label: 'Each node allocates |Sigma| + 1 = 27 pointers even when only 1 or 2 outgoing edges exist' },
          { id: 'b', label: 'Every character occupies 27 bytes in UTF-8 encoding' },
          { id: 'c', label: 'de la Briandais tries also allocate 27 pointers per node' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! Line 1 allocates 27 pointers at every single depth level, leaving 25+ NIL entries per node when branching is sparse.',
          b: 'Incorrect. The 27 count comes strictly from |Sigma| + 1 (26 letters plus 1 terminal symbol).',
          c: 'Incorrect. de la Briandais linked lists allocate only 2 pointers (firstChild, nextSibling) per active symbol node.',
        },
      },
      {
        id: 'm5-c2',
        title: 'Compact Trie vs. PATRICIA Node Collapse',
        prompt: 'In the dictionary {BIG, BIGGER, BILL, GOOD, GOSH}, the path from root along G -> O has only one outgoing child branch before splitting to O and S. Which trie collapses G -> O into a single edge "GO"?',
        codeLines: [
          '1: Non-Compact: root -G-> n1 -O-> n2 -> {O, S}',
          '2: Compact:     trims leaf-bound chains only',
          '3: PATRICIA:    collapses internal unary nodes',
        ],
        highlightLine: 3,
        options: [
          { id: 'a', label: 'Non-Compact Trie' },
          { id: 'b', label: 'Compact Trie (leaves only)' },
          { id: 'c', label: 'PATRICIA Trie' },
        ],
        correctId: 'c',
        lineFeedback: {
          a: 'Incorrect. Non-compact tries allow exactly one symbol per edge.',
          b: 'Incorrect. Compact tries trim unary chains leading to leaves, leaving internal unary node n1 untouched.',
          c: 'Correct! PATRICIA (Line 3) allows multi-character edge labels, collapsing internal unary nodes like n1 into "GO" (and "BI").',
        },
      },
    ],
  },
  {
    id: '06',
    slug: 'module-06',
    codeName: 'PRIORITY // BINARY_HEAPS',
    title: 'Priority Queues & Binary Heaps',
    subtitle: 'Complete Tree Height Proof, 1-Indexed Hole Bubbling & Percolate Up/Down',
    emblemStage: 3,
    summary:
      'Priority queues serve items by urgency (such as hospital ER triage or multiuser CPU job scheduling) using only Insert(X) and DeleteMin(). A Binary Min-Heap stores a complete binary tree inside a pointer-free 1-indexed array where every parent is smaller than its children. Its automatic completeness bounds nodes between 2^(h-1) and 2^h - 1, guaranteeing O(log N) Percolate Up and Percolate Down.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Height Proof: Complete binary tree of height h satisfies 2^(h-1) <= N <= 2^h - 1 -> max path length is O(log N).',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Slot 0 Blank Rule: Array[1] holds the Min (or Max) root; children are at 2i and 2i + 1, parent is at integer floor(i / 2).',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Hole Bubbling: Insert(X) opens a hole at N + 1 and percolates UP; DeleteMin() pops root[1], takes Y = array[N], and percolates the hole DOWN toward the smaller child.',
      },
    ],
    complexityRows: [
      { operation: 'FindMin() (Peek Root)', time: 'O(1)', space: 'O(1)', note: 'Direct read at array[1]' },
      { operation: 'Insert(X) via Percolate Up', time: 'O(log N)', space: 'O(N)', note: 'At most height h - 1 parent swaps' },
      { operation: 'DeleteMin() via Percolate Down', time: 'O(log N)', space: 'O(N)', note: 'Swap hole with smaller child down path' },
    ],
    tokenCallouts: [
      {
        token: 'array[hole / 2]',
        title: 'Pointer-Free Parent Jump',
        explanation: 'Integer division floor(i / 2) computes the parent index directly in O(1) without storing left/right/parent pointers.',
      },
      {
        token: 'smaller child',
        title: 'Percolate Down Choice Invariant',
        explanation: 'Swapping the hole with the SMALLER of array[2*hole] and array[2*hole+1] ensures the promoted child stays smaller than its sibling.',
      },
      {
        token: '2^(h-1) <= N <= 2^h - 1',
        title: 'Complete Tree Logarithm Bound',
        explanation: 'All upper h - 1 levels are completely full (2^(h-1) - 1 nodes), plus 1 to 2^(h-1) nodes at level h.',
      },
    ],
    playground: {
      title: '1-Indexed Min-Heap Insert & DeleteMin',
      instructions:
        'Implement MinHeap::insert(int x) (Percolate Up) and MinHeap::deleteMin() (Percolate Down) in C++17 on a 1-indexed vector with slot 0 reserved.',
      starterCode: `class MinHeap {
public:
  vector<int> arr = {0};

  void insert(int x) {
    int hole = static_cast<int>(arr.size());
    arr.push_back(0);
    while (hole > 1 && x < arr[hole / 2]) {
      arr[hole] = arr[hole / 2];
      hole /= 2;
    }
    arr[hole] = x;
  }

  int deleteMin() {
    if (arr.size() <= 1) return -1;
    int minVal = arr[1];
    int last = arr.back();
    arr.pop_back();
    if (arr.size() == 1) return minVal;
    int hole = 1;
    int n = static_cast<int>(arr.size()) - 1;
    while (2 * hole <= n) {
      int child = 2 * hole;
      if (child + 1 <= n && arr[child + 1] < arr[child]) child++;
      if (arr[child] < last) {
        arr[hole] = arr[child];
        hole = child;
      } else {
        break;
      }
    }
    arr[hole] = last;
    return minVal;
  }
};`,
      hint: 'Use integer division hole / 2 directly in C++! In deleteMin, compare arr[child + 1] < arr[child] only when child + 1 <= n.',
      testHarness: `MinHeap h;
for (int v : {18, 14, 9, 7, 5, 2}) h.insert(v);
assertEq(h.arr[1], 2, "min element at slot 1");
assertEq(h.deleteMin(), 2, "pop 2");
assertEq(h.deleteMin(), 5, "pop 5");
assertEq(h.deleteMin(), 7, "pop 7");
h.insert(1);
assertEq(h.arr[1], 1, "percolated 1 to root");
cout << "Min-Heap verified; current root = " << h.arr[1] << endl;`,
    },
    challenges: [
      {
        id: 'm6-c1',
        title: 'Percolate Down Child Selection Bug',
        prompt: 'Suppose Min-Heap root [1] is deleted, leaving hole = 1 with children array[2] = 12 and array[3] = 6, while Y = 20. What fails if we swap the hole with the LARGER child (12) instead of the smaller child (6)?',
        codeLines: [
          '1: // Buggy: promoted larger child instead of smaller',
          '2: array[1] = array[2]; // array[1] = 12',
          '3: // array[3] stays 6',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: 'Parent 12 becomes greater than its right child 6, violating the Min-Heap invariant' },
          { id: 'b', label: 'Slot 0 becomes overwritten by Y' },
          { id: 'c', label: 'The tree ceases to be a complete binary tree' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! At Line 2, promoting 12 above sibling 6 puts 12 > 6 at the root, breaking heap order immediately.',
          b: 'Incorrect. Slot 0 is untouched; the bug violates heap order between slot 1 and slot 3.',
          c: 'Incorrect. Tree shape only depends on removing the last slot N.',
        },
      },
      {
        id: 'm6-c2',
        title: '1-Indexed Parent Arithmetic',
        prompt: 'In a 1-indexed binary heap stored in array[1..10], which slots are the parent and right child of node at slot 5?',
        codeLines: [
          '1: parent = floor(i / 2);',
          '2: left   = 2 * i;',
          '3: right  = 2 * i + 1;',
        ],
        highlightLine: 1,
        options: [
          { id: 'a', label: 'Parent = slot 2, Right child = slot 10' },
          { id: 'b', label: 'Parent = slot 2, Right child = none (11 > 10)' },
          { id: 'c', label: 'Parent = slot 3, Right child = slot 11' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. Slot 2 * 5 = 10 is the LEFT child of slot 5, not the right child.',
          b: 'Correct! floor(5 / 2) = 2 is the parent, left = 10 is inside bounds, and right = 2 * 5 + 1 = 11 exceeds N = 10.',
          c: 'Incorrect. Integer division 5 / 2 truncates to 2, never rounds up to 3.',
        },
      },
    ],
  },
  {
    id: '07',
    slug: 'module-07',
    codeName: 'TOPOLOGY // GRAPH_MODELS',
    title: 'Graph Theory & Representations',
    subtitle: 'Undirected/Directed Bounds, Degree Theorems, Bipartite Graphs, Matrices & Lists',
    emblemStage: 3,
    summary:
      'A graph G = (V, E) models arbitrary pairwise relationships across vertices and edges. Fundamental structural invariants govern every representation: undirected graphs cap at n(n - 1) / 2 edges with sum(deg) = 2e, while directed graphs cap at n(n - 1) with sum(in) = sum(out) = e. Choosing between O(n^2) Adjacency Matrices and O(n + e) Linked or Array Adjacency Lists trades space for edge-lookup speed.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'Handshake Theorem: Sum of vertex degrees equals 2e in an undirected graph; in digraphs, sum(in-degrees) = sum(out-degrees) = e.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Complete Graph Edge Bounds: Max edges = n(n - 1) / 2 for undirected simple graphs and n(n - 1) for directed graphs.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Space Comparison: Adjacency matrix uses n^2 bits (or n(n-1)/2 triangle); Adjacency list uses array length n plus 2e chain nodes (undirected) or e nodes (digraph).',
      },
    ],
    complexityRows: [
      { operation: 'Adjacency Matrix (Check edge u,v)', time: 'O(1)', space: 'O(n^2)', note: 'Finding vertex degree takes O(n) scan' },
      { operation: 'Linked Adjacency List', time: 'O(deg(u))', space: 'O(n + e)', note: '2e chain nodes undirected; e digraph' },
      { operation: 'Array Adjacency List', time: 'O(deg(u))', space: 'O(n + e)', note: 'Cache-friendly contiguous edge arrays' },
    ],
    tokenCallouts: [
      {
        token: 'sum(deg) = 2e',
        title: 'Undirected Handshaking Lemma',
        explanation: 'Every undirected edge (u, v) contributes +1 to degree(u) and +1 to degree(v), so total degree sum across V is always even (2e).',
      },
      {
        token: 'A(i, j) == A(j, i)',
        title: 'Undirected Matrix Symmetry',
        explanation: 'Undirected adjacency matrices are symmetric around a zero diagonal; digraph matrices need not be symmetric.',
      },
      {
        token: 'Bipartition (X, Y)',
        title: 'Bipartite Graph Condition',
        explanation: 'Vertices split into two disjoint sets X and Y such that every edge connects one endpoint in X to one in Y (no odd cycles).',
      },
    ],
    playground: {
      title: 'Adjacency List & Degree Analyzer',
      instructions:
        'Implement buildAdjListAndMetrics(int n, const vector<pair<int, int>>& edges, bool directed) in C++17 using 1-indexed vertices 1..n.',
      starterCode: `struct GraphMetrics {
  vector<vector<int>> adj;
  int sumDegrees;
  int maxEdges;
};

GraphMetrics buildAdjListAndMetrics(
    int n, const vector<pair<int, int>>& edges, bool directed = false) {
  vector<vector<int>> adj(n + 1);
  for (const auto& e : edges) {
    adj[e.first].push_back(e.second);
    if (!directed) adj[e.second].push_back(e.first);
  }
  int sumDegrees = 0;
  for (int i = 1; i <= n; ++i) {
    sumDegrees += static_cast<int>(adj[i].size());
  }
  int maxEdges = directed ? n * (n - 1) : (n * (n - 1)) / 2;
  return {adj, sumDegrees, maxEdges};
}`,
      hint: 'Push both u -> v and v -> u when directed is false. Sum adj[1..n].size() to verify sumDegrees == 2 * edges.size() for undirected graphs.',
      testHarness: `auto res = buildAdjListAndMetrics(5, {{1,2},{1,4},{2,5},{4,5},{3,5}}, false);
assertEq(res.sumDegrees, 10, "sum(deg) = 2e = 10");
assertEq(res.maxEdges, 10, "max edges K_5 = 10");
assertEq(static_cast<int>(res.adj[5].size()), 3, "deg(5) = 3");

auto dig = buildAdjListAndMetrics(5, {{1,4},{2,1},{2,5},{4,5},{5,2},{5,3}}, true);
assertEq(dig.sumDegrees, 6, "digraph sum(out) = e = 6");
assertEq(dig.maxEdges, 20, "max digraph edges = 20");
cout << "Graph adjacency metrics verified for undirected and directed models." << endl;`,
    },
    challenges: [
      {
        id: 'm7-c1',
        title: 'Linked Adjacency List Chain Node Count',
        prompt: 'An undirected graph has n = 100 vertices and e = 240 edges. How many total chain nodes are stored across all linked adjacency lists?',
        codeLines: [
          '1: Array length = n = 100 header slots',
          '2: Each undirected edge (u, v) inserts v in aList[u] and u in aList[v]',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: '240 chain nodes (e)' },
          { id: 'b', label: '480 chain nodes (2e)' },
          { id: 'c', label: '10,000 entries (n^2)' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. e chain nodes applies only to a directed graph.',
          b: 'Correct! At Line 2, every undirected edge appears twice (in both endpoints’ lists), producing 2e = 480 chain nodes.',
          c: 'Incorrect. n^2 = 10,000 is the size of an adjacency matrix, not an adjacency list.',
        },
      },
      {
        id: 'm7-c2',
        title: 'Digraph vs. Undirected Matrix Symmetry',
        prompt: 'Why is the adjacency matrix of an undirected simple graph always symmetric, whereas a digraph matrix is not?',
        codeLines: [
          '1: Undirected: (u, v) == (v, u)',
          '2: Directed:   (u, v) != (v, u)',
        ],
        highlightLine: 2,
        options: [
          { id: 'a', label: 'Directed edges have orientation, so A[u][v] = 1 does not imply A[v][u] = 1' },
          { id: 'b', label: 'Directed matrices place 1s along the main diagonal' },
          { id: 'c', label: 'Digraphs cannot store weighted edges' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! One-way arcs set only A[u][v] = 1 (Line 2), breaking mirror symmetry across the diagonal.',
          b: 'Incorrect. Simple graphs and simple digraphs (no self-loops) both have zero diagonal entries.',
          c: 'Incorrect. Weighted digraphs simply store C(i, j) cost entries instead of 0/1.',
        },
      },
    ],
  },
  {
    id: '08',
    slug: 'module-08',
    codeName: 'TRAVERSALS // DFS_BFS_EULER',
    title: 'Graph Traversals & Euler Circuits',
    subtitle: 'DFS, BFS, Disconnected Components & Hierholzer Cycle-Splicing',
    emblemStage: 4,
    summary:
      'Systematic graph exploration visits every reachable vertex via Depth-First Search (recursive preorder-like dive) or Breadth-First Search (FIFO queue level-by-level expansion). Both run in O(E) using adjacency lists vs. O(n^2) with adjacency matrices, discover connected components across disconnected graphs, and power Hierholzer cycle-splicing to traverse every edge exactly once in an Euler Circuit.',
    keyRules: [
      {
        tag: '[KEY RULE]',
        rule: 'DFS vs. BFS Complexity: Connected graph traversal runs in O(E) on Adjacency Lists vs. O(n^2) on Adjacency Matrices.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Unconnected Graph Wrapper: Loop v = 1..n and launch DFS(v) (or BFS) whenever v.mark == NOT_VISITED to discover every connected component.',
      },
      {
        tag: '[KEY RULE]',
        rule: 'Euler Circuit Splicing: Walk unvisited edges back to start v (e.g., A-C-B-A), find vertex w with unvisited edges (C -> C-D-E-C), and splice in place (A-C-D-E-C-B-A).',
      },
    ],
    complexityRows: [
      { operation: 'DFS / BFS (Adjacency List)', time: 'O(V + E) / O(E)*', space: 'O(V)', note: '*O(E) for connected graphs' },
      { operation: 'DFS / BFS (Adjacency Matrix)', time: 'O(n^2)', space: 'O(n)', note: 'Scans entire row of n columns per vertex' },
      { operation: 'Euler Circuit Splicing', time: 'O(E)', space: 'O(E)', note: 'Requires connected graph with even vertex degrees' },
    ],
    tokenCallouts: [
      {
        token: 'w.mark = VISITED on Enqueue',
        title: 'Early BFS Marking Guard',
        explanation: 'Marking w as VISITED immediately when enqueueing prevents neighboring vertices at the same level from pushing duplicate copies of w into Q.',
      },
      {
        token: 'O(E) vs O(n^2)',
        title: 'Representation Impact on Traversal',
        explanation: 'Scanning adjacency lists inspects only actual edges (2E total); scanning matrix rows inspects all n^2 cells even when the graph is sparse.',
      },
      {
        token: 'Splice at C',
        title: 'Cycle Substitution Step',
        explanation: 'Replacing vertex C in A-C-B-A with closed cycle C-D-E-C yields A-C-D-E-C-B-A, preserving start/end continuity across every edge.',
      },
    ],
    playground: {
      title: 'BFS & Connected Component Counter',
      instructions:
        'Implement countComponentsAndBFS(vertices, adj) in C++17 returning the connected component count and BFS visit sequence.',
      starterCode: `struct BfsResult {
  int components;
  vector<int> order;
};

BfsResult countComponentsAndBFS(
    const vector<int>& vertices,
    const unordered_map<int, vector<int>>& adj) {
  unordered_set<int> visited;
  vector<int> order;
  int components = 0;

  for (int seed : vertices) {
    if (visited.count(seed)) continue;
    components++;
    queue<int> q;
    q.push(seed);
    visited.insert(seed);
    while (!q.empty()) {
      int v = q.front();
      q.pop();
      order.push_back(v);
      auto it = adj.find(v);
      if (it != adj.end()) {
        for (int w : it->second) {
          if (!visited.count(w)) {
            visited.insert(w);
            q.push(w);
          }
        }
      }
    }
  }
  return {components, order};
}`,
      hint: 'Call visited.insert(w) right before q.push(w) so nodes are never queued twice. Increment components only when an unvisited seed starts a new BFS.',
      testHarness: `unordered_map<int, vector<int>> adj = {
  {1, {2, 4}}, {2, {1, 5}}, {3, {5}}, {4, {1, 6}},
  {5, {2, 3, 6}}, {6, {4, 5}}, {7, {8}}, {8, {7}}
};
auto res = countComponentsAndBFS({1, 2, 3, 4, 5, 6, 7, 8}, adj);
vector<int> expectedOrder{1, 2, 4, 5, 6, 3, 7, 8};
assertEq(res.components, 2, "two connected components");
assertEq(res.order, expectedOrder, "BFS visit sequence");
cout << "Components: " << res.components << ", Visited: " << res.order.size() << endl;`,
    },
    challenges: [
      {
        id: 'm8-c1',
        title: 'BFS Duplicate Queue Bug',
        prompt: 'In BFS, what happens if you move visited[w] = true; out of the enqueue branch and instead mark vertices only AFTER they are dequeued?',
        codeLines: [
          '1: int v = Q.front(); Q.pop();',
          '2: // Bug: visited[v] = true moved here!',
          '3: for (int w : adj[v])',
          '4:   if (!visited[w]) Q.push(w);',
        ],
        highlightLine: 4,
        options: [
          { id: 'a', label: 'Multiple neighbors of an unvisited vertex w enqueue duplicate copies of w into Q simultaneously' },
          { id: 'b', label: 'BFS silently transforms into recursive DFS' },
          { id: 'c', label: 'Time complexity improves from O(n^2) to O(log n)' },
        ],
        correctId: 'a',
        lineFeedback: {
          a: 'Correct! Because w remains NOT_VISITED at Line 4 until popped later, every common neighbor queues w again, bloating Q and revisiting w.',
          b: 'Incorrect. A FIFO queue still explores level-by-level, just with redundant duplicate entries.',
          c: 'Incorrect. Duplicate queue operations only degrade performance.',
        },
      },
      {
        id: 'm8-c2',
        title: 'Euler Circuit Cycle Splicing',
        prompt: 'Starting at A in the bowtie graph, first DFS traverses A - C - B - A, leaving triangle C - D - E - C unvisited. How does the algorithm merge them?',
        codeLines: [
          '1: Path 1 = A - C - B - A',
          '2: Path 2 = C - D - E - C',
          '3: Splice Path 2 at vertex C inside Path 1',
        ],
        highlightLine: 3,
        options: [
          { id: 'a', label: 'A - C - B - A - C - D - E - C' },
          { id: 'b', label: 'A - C - D - E - C - B - A' },
          { id: 'c', label: 'A - B - C - D - E - A' },
        ],
        correctId: 'b',
        lineFeedback: {
          a: 'Incorrect. Appending Path 2 at the end leaves the circuit ending at C instead of returning to A.',
          b: 'Correct! Replacing C inside Path 1 with all of Path 2 (Line 3) seamlessly visits all 6 edges and returns to A.',
          c: 'Incorrect. Skipping edge C-B and edge C-E leaves unvisited edges.',
        },
      },
    ],
  },
];
