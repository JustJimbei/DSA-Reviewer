You are a Principal Creative Technologist, Swiss-Grid Editorial Designer, and Computer Science Educator. I have attached a set of Data Structures & Algorithms lecture PDFs along with `toFollow.md`. Your mission is to ingest all attached learning materials, sanitize and structure them into a complete interactive curriculum, and engineer a bespoke, deeply interactive web application that strictly obeys every visual, motion, and pedagogical specification in `toFollow.md`.

---

### STEP 1: MATERIAL INGESTION, DEDUPLICATION & SANITIZATION
Before writing application code, process all attached PDFs according to these exact rules:
1. **Deduplicate & Sequence into 8 Modules:** Detect that two of the uploaded Priority Queue / Heap files are identical duplicates and merge them into a single module. Organize all unique lectures into **8 sequential modules (`MODULE 01` through `MODULE 08`)**:
   - **Module 01 — Stacks & Queues (Linear ADTs):** Stack (`LIFO`, `Push`, `Pop`), Array vs. Linked List Stack implementations, expression parsing & backtracking; Queue (`FIFO`, `Enqueue`, `Dequeue`), Circular Array (`Front`, `Rear`, `Size`, modulo wrap-around, full vs. empty disambiguation), Chain & Circular Linked List Queues (`Last->Next`), and $O(1)$ complexity.
   - **Module 02 — Trees & Binary Tree Traversals:** Linear vs. hierarchical data, root/level/height bounds ($h \le n \le 2^h - 1$, $\lceil \log_2(n+1) \rceil \le h \le n$), Full vs. Complete Binary Trees, 1-indexed Array representation (`parent = i/2`, `left = 2i`, `right = 2i+1`, right-skewed array space waste) vs. Linked `BinaryTreeNode`, and Preorder, Inorder (projection method), Postorder, and Level-Order (FIFO queue) traversals + Expression Trees (prefix, infix, postfix).
   - **Module 03 — Binary Search Trees (BST):** BST ordering invariant (`left < root < right`), recursive `Find`, `FindMin`, `FindMax`, `Insert`, and `Remove` (all 3 cases: leaf node, single child, two children via left-subtree max or right-subtree min), balanced $O(\log n)$ vs. degenerate $O(n)$ / $O(n^2)$ sorted-input skew, and asymmetric removal skew.
   - **Module 04 — Threaded Binary Trees & Huffman Coding:** Reclaiming $(n+1)$ null pointers out of $2n$ links via left/right in-order threads and boolean tag flags for stack-free iterative traversal; Fixed-length vs. Variable-length encoding ambiguity, the Prefix Property, and Huffman's greedy tree-merging algorithm (`0` = left branch, `1` = right branch, encoding and decoding phases).
   - **Module 05 — Tries, Compact Tries & PATRICIA:** Multi-way retrieval trees over finite alphabets with terminal symbol (`$` / `\0`), partial prefix queries, `FIND`, `INSERT`, and `DELETE`, Array pointer nodes ($|\Sigma|+1$ cells) vs. de la Briandais first-child/next-sibling Linked Lists, Compact Tries (trimming unary leaf chains), and PATRICIA Tries (collapsing internal unary nodes into multi-character edges).
   - **Module 06 — Priority Queues & Binary Heaps:** Priority Queue ADT (`Insert(X)`, `DeleteMin()`), ER triage & CPU job scheduling, Min-Heap vs. Max-Heap, Complete Binary Tree height proof ($2^{h-1} \le N \le 2^h - 1 \implies O(\log N)$), 1-indexed array mapping (slot `0` blank), `Insert` via Percolate Up ("hole" bubbling), and `DeleteMin` via Percolate Down (swapping with the smaller child).
   - **Module 07 — Graph Theory & Representations:** $G = (V, E)$, directed vs. undirected graphs, paths, simple paths, circuits, cycles, walks, trails, connected/disconnected/complete graphs ($n(n-1)/2$ vs. $n(n-1)$ max edges), trees, forests, multigraphs, bipartite & complete bipartite graphs, weighted graphs, vertex degree ($\sum \text{deg} = 2e$), in-degree/out-degree ($\sum \text{in} = \sum \text{out} = e$), Adjacency Matrices ($O(n^2)$ space), Linked Adjacency Lists, and Array Adjacency Lists.
   - **Module 08 — Graph Traversals & Euler Circuits:** Systematic traversal via Depth-First Search (DFS, recursive & disconnected wrapper) and Breadth-First Search (BFS, FIFO queue level-by-level), $O(E)$ adjacency list vs. $O(n^2)$ adjacency matrix time complexity, finding connected components, and Hierholzer-style cycle-splicing algorithm for Euler Circuits (e.g., splicing `A-C-B-A` and `C-D-E-C` into `A-C-D-E-C-B-A`).
2. **Strict Source Sanitization:** Strip 100% of author names, dates, slide deck watermarks, file names, and any institutional/location metadata. Present the content purely as a unified, self-contained **Data Structures & Algorithms Engineering Manual**.

---

### STEP 2: ENFORCE `toFollow.md` DESIGN & MOTION ARCHITECTURE
Implement every visual and interactive rule from `toFollow.md` with zero compromise:
- **4-Color Swiss-Brutalist Palette:** Raw Concrete Gray (`#D6D6D6`), Pitch Carbon Black (`#0A0A0A`), Signal Vermilion Red (`#C81010`), Industrial Cadmium Ochre (`#E2A418` used surgically at 5–10% for mutated states, active pointers, and `[KEY RULE]` tags), and Pure White (`#FFFFFF`).
- **Razor-Sharp `0px` Geometry:** Enforce `border-radius: 0px` globally, `1px solid` structural hairlines, asymmetric 12-column Swiss editorial grids, the 4-blade architectural asterisk (`×`), translucent cursor-block character accents on heavy display titles, and procedural Canvas/SVG Brutalist concrete slab graphics (zero external image URLs).
- **GSAP + `ScrollTrigger` Morph Choreography:**
  1. Scroll-scrubbed SVG emblem morphing (`×` → `{ }` → decision diamond → cycle polygon → `█`) shifting between `#C81010` and `#E2A418`.
  2. Scroll-scrubbed `clip-path: polygon(...)` architectural slab transitions between `#D6D6D6`, `#0A0A0A`, and `#C81010` bands.
  3. Scroll-driven translucent cursor block morphing across active lesson headers.
  4. Snap-invert `1px` buttons, Signal Red syllabus row illumination with `#E2A418` index tags, and hover-to-inspect code token callouts.

---

### STEP 3: BUILD THE 4-PART INTERACTIVE STUDIO FOR ALL 8 MODULES
Every single module (`01` through `08`) must include all four interactive components—do not truncate or simplify later modules:
1. **Interactive Structural Visualizer / Mental Model:** Clickable, animated Canvas/SVG diagram directly tied to the module's algorithms (using `#C81010` for active traversal/execution paths and `#E2A418` for mutated values, pointers, or hole swaps).
2. **Line-by-Line Execution Stepper:** Authentic algorithm implementations from the slides with `[ STEP BACK ]`, `[ STEP FORWARD ]`, and `[ AUTO-RUN ]` controls, a Signal Red active line bar, and a live State & Memory Inspector flashing mutated variables in `#E2A418`.
3. **Live In-Browser Code Playground:** Editable code editor pre-loaded with a practical implementation exercise for that module (`[ RUN CODE ]`, `[ RESET ]`, `[ HINT ]`) executing live in the browser with real terminal output.
4. **Interactive "Debug / Predict Output" Challenge:** 1–2 edge-case coding puzzles per module with instant line-level technical feedback and `localStorage` mastery tracking synced to the top Dynamic Syllabus Matrix (`[INDEX 01–08]`).

---

### STEP 4: EXECUTION & QUALITY CHECK
Build a clean, modular, responsive single-page web application (or structured Vite + React/Vanilla JS + GSAP project) that runs immediately with zero broken dependencies, zero placeholder text, and complete coverage of all 8 modules.