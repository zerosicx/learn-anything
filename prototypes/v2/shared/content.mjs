// Real site content, copied from content/ on zerosicx-content-migration.
// The chapter body is abridged to its first sections plus the visualiser.

export const site = {
  name: "Learn Anything",
  headline: "Tricky ideas, explained until they click.",
  intro:
    "Free tutorials, short videos and hands-on pages by Hannah, for engineers and for anyone who is just curious.",
  topicsBlurb: "Mostly software, with a few detours into food and travel.",
  browseIntro:
    "Tutorials, videos, resources and interactive pages, filtered by topic, format or tag.",
};

export const categories = [
  {
    slug: "software-engineering",
    label: "Software Engineering",
    short: "SE",
    count: 4,
  },
  {
    slug: "food-and-nutrition",
    label: "Food & Nutrition",
    short: "FOOD",
    count: 1,
  },
  {
    slug: "travel-and-plans",
    label: "Travel & plans",
    short: "TRAVEL",
    count: 1,
  },
];

export const formats = [
  { label: "Tutorial", count: 3 },
  { label: "Resource", count: 2 },
  { label: "Interactive", count: 1 },
  { label: "Video", count: 0 },
];

export const tags = [
  "React",
  "Architecture",
  "Design Patterns",
  "TypeScript",
  "JavaScript",
  "Performance",
  "DSA",
  "Gluten-Free",
  "Detox",
  "NSW",
  "Road trip",
];

export const popularTags = [
  "React",
  "Architecture",
  "Design Patterns",
  "Detox",
];

export const items = [
  {
    title: "Lazy loading",
    description:
      "Don't load things until you actually need them: faster apps, less bandwidth and happier users, with dynamic import(), React.lazy and native image lazy loading.",
    format: "Tutorial",
    category: "Software Engineering",
    categoryShort: "SE",
    date: "16 Mar 2026",
    iso: "2026-03-16",
    tags: ["Performance", "JavaScript", "React"],
    minutes: 9,
  },
  {
    title: "Easter road trip: Good Friday",
    description:
      "A Good Friday day trip from Wentworth Point to The Entrance on the NSW Central Coast, with two lookouts and a gluten-free friendly lunch on the way.",
    format: "Resource",
    category: "Travel & plans",
    categoryShort: "TRAVEL",
    date: "10 Mar 2026",
    iso: "2026-03-10",
    tags: ["NSW", "Road trip"],
  },
  {
    title: "Data Structures & Algorithms in TypeScript",
    description:
      "The core data structures and algorithm patterns, explained from first principles with TypeScript code and live visualisers.",
    format: "Tutorial",
    category: "Software Engineering",
    categoryShort: "SE",
    date: "1 Mar 2026",
    iso: "2026-03-01",
    tags: ["DSA", "TypeScript"],
    chapters: 16,
    href: "chapter.html",
  },
  {
    title: "Heal my gut",
    description:
      "A gluten-free, low-starch food reference: what to eat freely, what to keep moderate, what to avoid, and swaps for the foods that are hardest to give up.",
    format: "Resource",
    category: "Food & Nutrition",
    categoryShort: "FOOD",
    date: "21 Feb 2026",
    iso: "2026-02-21",
    tags: ["Gluten-Free", "Low-Starch", "Detox"],
  },
  {
    title: "State machine design",
    description:
      "Mental models for debugging complex systems: dig out the hidden state machines in your code, make impossible states unrepresentable, and debug by asking where expected and actual state diverged.",
    format: "Tutorial",
    category: "Software Engineering",
    categoryShort: "SE",
    date: "3 Feb 2026",
    iso: "2026-02-03",
    tags: ["Architecture", "Design Patterns", "React"],
    minutes: 12,
  },
  {
    title: "Work-style assessment",
    description:
      "Six questions that place you in one of four work archetypes: Organizer, Analyst, Connector or Visionary.",
    format: "Interactive",
    category: "Software Engineering",
    categoryShort: "SE",
    date: "1 Feb 2026",
    iso: "2026-02-01",
    tags: ["Self-Assessment", "Productivity"],
  },
];

export const series = {
  title: "Data Structures & Algorithms in TypeScript",
  short: "DSA in TypeScript",
  chapterCount: 16,
};

export const chapter = {
  number: 1,
  title: "Arrays & Hashing",
  description:
    "Contiguous memory, index-based access, and the data structures that power everything else.",
  section: "Foundations",
  minutes: 14,
  next: {
    number: 2,
    title: "Two Pointers",
    description:
      "Converging and diverging pointer techniques for sorted arrays and strings.",
  },
  toc: [
    { id: "what-is-an-array", label: "What is an array?" },
    { id: "dynamic-arrays", label: "Dynamic arrays in TypeScript" },
    { id: "operations", label: "Common array operations" },
    { id: "hash-maps", label: "Hash maps" },
    { id: "try-it", label: "Try it: dynamic array" },
  ],
};

const cells = [10, 20, 30, 40, 50, 60]
  .map((value, i) => {
    const x = 10 + i * 90;
    const addr = `0x${(i * 4).toString(16).toUpperCase().padStart(2, "0")}`;
    return `<rect class="d-cell${i === 3 ? " d-focus" : ""}" x="${x}" y="24" width="80" height="50"/>
      <text class="d-value" x="${x + 40}" y="55">${value}</text>
      <text class="d-index" x="${x + 40}" y="96">${i}</text>
      <text class="d-addr" x="${x + 40}" y="16">${addr}</text>`;
  })
  .join("");

export const arrayFigure = `<svg class="diagram" viewBox="0 0 620 110" role="img" aria-label="Six array cells holding 10 to 60 at indices 0 to 5, each labelled with a memory address four bytes after the last">
  ${cells}
  <line class="d-dash" x1="550" y1="49" x2="604" y2="49"/>
</svg>`;

export const chapterBody = {
  intro: `<h2 id="what-is-an-array">What is an array?</h2>
<p>An array is the simplest data structure there is: a contiguous block of memory where each element sits at a fixed offset from the start. Because the elements are side by side, you can jump to any index in constant time. The CPU just works out <code>base_address + index × element_size</code>.</p>
<p>That direct access is what makes arrays so useful. There is no traversal and no pointer chasing, only arithmetic.</p>`,
  figureCaption: "Index 3 lives at 0x0C: the base address plus 3 × 4 bytes.",
  keyInsight: {
    title: "Key insight",
    body: "Array access is O(1) because the memory address of any element can be computed straight from its index. Hash maps, heaps and many other structures are built on this.",
  },
  dynamic: `<h2 id="dynamic-arrays">Dynamic arrays in TypeScript</h2>
<p>In lower-level languages like C, an array has a fixed size: you allocate a block of memory and that is all you get. JavaScript, and so TypeScript, gives you <strong>dynamic arrays</strong> that resize themselves.</p>
<p>When you push past the current capacity, the engine allocates a new, larger block (usually 1.5 to 2 times the old size), copies every element across and frees the old block. Most <code>push</code> calls are O(1), but the occasional one is O(n) because of the copy. Amortised over many pushes, it averages out to O(1).</p>`,
  code: `<span class="tk-k">const</span> nums: <span class="tk-t">number</span>[] = [<span class="tk-n">1</span>, <span class="tk-n">2</span>, <span class="tk-n">3</span>, <span class="tk-n">4</span>, <span class="tk-n">5</span>];

<span class="tk-c">// push: append to the end, amortised O(1)</span>
nums.<span class="tk-f">push</span>(<span class="tk-n">6</span>); <span class="tk-c">// [1, 2, 3, 4, 5, 6]</span>

<span class="tk-c">// pop: remove from the end, O(1)</span>
nums.<span class="tk-f">pop</span>(); <span class="tk-c">// [1, 2, 3, 4, 5]</span>

<span class="tk-c">// unshift: insert at the start, O(n)</span>
nums.<span class="tk-f">unshift</span>(<span class="tk-n">0</span>); <span class="tk-c">// [0, 1, 2, 3, 4, 5]</span>`,
  watchOut: {
    title: "Watch out",
    body: "<code>unshift</code> and <code>shift</code> are O(n) because every element after the insertion or removal point has to move. If you insert at the front a lot, use a deque or a linked list instead.",
  },
  operations: `<h2 id="operations">Common array operations</h2>
<table>
  <thead><tr><th>Operation</th><th>Description</th><th>Time</th></tr></thead>
  <tbody>
    <tr><td>Access by index</td><td>Read or write <code>arr[i]</code></td><td>O(1)</td></tr>
    <tr><td>Push (end)</td><td>Append to end</td><td>O(1)*</td></tr>
    <tr><td>Pop (end)</td><td>Remove from end</td><td>O(1)</td></tr>
    <tr><td>Unshift (start)</td><td>Insert at beginning</td><td>O(n)</td></tr>
    <tr><td>Search (sorted)</td><td>Binary search</td><td>O(log n)</td></tr>
  </tbody>
</table>
<p class="footnote">* Amortised O(1). An occasional resize makes a single push O(n), but averaged over many pushes the cost is constant.</p>`,
  hashMaps: `<h2 id="hash-maps">Hash maps</h2>
<p>A hash map (also called a hash table or dictionary) stores key-value pairs with close to constant-time lookup. You run the key through a <strong>hash function</strong> to get a numeric index, then store the value at that index in an underlying array.</p>
<p>A good hash function spreads keys evenly across the buckets. When two keys hash to the same index, that is a <strong>collision</strong>, and you need a strategy for it. The most common one is <strong>chaining</strong>: each bucket holds a list of every key-value pair that hashed to that index.</p>`,
  tryIt: `<h2 id="try-it">Try it: dynamic array</h2>`,
};

export const viz = {
  title: "Try it: push and pop",
  description:
    "Push values until the array is full and watch it double in size. Each cell is one element.",
};
