import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Identity details as per PDF requirements
const USER_ID = "ramcharan_nagulakonda_24042026";
const EMAIL_ID = "ramcharan_nagulakonda@srmap.edu.in";
const COLLEGE_ROLL_NUMBER = "21CS1001"; // Placeholder, adjusted to match user if known

interface Edge {
  parent: string;
  child: string;
  raw: string;
}

interface TreeStructure {
  [key: string]: TreeStructure;
}

interface Hierarchy {
  root: string;
  tree: TreeStructure;
  depth?: number;
  has_cycle?: boolean;
}

function processGraph(data: string[]) {
  const invalid_entries: string[] = [];
  const duplicate_edges: string[] = [];
  const seen_edges = new Set<string>();
  const valid_edges: Edge[] = [];
  const nodes = new Set<string>();
  const in_degree = new Map<string, number>();
  const out_edges = new Map<string, string[]>();
  const child_to_parents = new Map<string, string[]>();

  // 1. Validation and Parsing
  data.forEach((entry) => {
    const trimmed = entry.trim();
    const match = trimmed.match(/^([A-Z])->([A-Z])$/);
    if (!match || match[1] === match[2]) {
      invalid_entries.push(entry);
      return;
    }

    const [_, parent, child] = match;
    const edgeKey = `${parent}->${child}`;

    if (seen_edges.has(edgeKey)) {
      if (!duplicate_edges.includes(edgeKey)) {
        duplicate_edges.push(edgeKey);
      }
      return;
    }

    // Diamond case: first parent wins
    if ((child_to_parents.get(child)?.length || 0) >= 1) {
      // Discard subsequent parents silently as per rule 4
      return;
    }

    seen_edges.add(edgeKey);
    valid_edges.push({ parent, child, raw: trimmed });
    nodes.add(parent);
    nodes.add(child);
    
    const current_out = out_edges.get(parent) || [];
    out_edges.set(parent, [...current_out, child]);

    const parents = child_to_parents.get(child) || [];
    child_to_parents.set(child, [...parents, parent]);

    in_degree.set(child, (in_degree.get(child) || 0) + 1);
    if (!in_degree.has(parent)) in_degree.set(parent, 0);
  });

  // 2. Identify Roots
  const allNodes = Array.from(nodes).sort();
  const roots = allNodes.filter(node => (in_degree.get(node) || 0) === 0);

  const processedNodes = new Set<string>();
  const hierarchies: Hierarchy[] = [];

  function buildTree(node: string, visited: Set<string>, pathNodes: Set<string>): { tree: TreeStructure; depth: number; hasCycle: boolean } {
    if (pathNodes.has(node)) {
      return { tree: {}, depth: 0, hasCycle: true };
    }
    
    pathNodes.add(node);
    visited.add(node);
    processedNodes.add(node);

    const children = out_edges.get(node) || [];
    const subtree: TreeStructure = {};
    let maxChildDepth = 0;
    let cycleFound = false;

    for (const child of children.sort()) {
      const result = buildTree(child, visited, new Set(pathNodes));
      if (result.hasCycle) {
        cycleFound = true;
        break;
      }
      subtree[child] = result.tree;
      maxChildDepth = Math.max(maxChildDepth, result.depth);
    }

    if (cycleFound) {
      return { tree: {}, depth: 0, hasCycle: true };
    }

    return { tree: subtree, depth: 1 + maxChildDepth, hasCycle: false };
  }

  // Handle trees starting from roots
  for (const root of roots) {
    const { tree, depth, hasCycle } = buildTree(root, new Set(), new Set());
    const hier: Hierarchy = {
      root,
      tree: hasCycle ? {} : { [root]: tree }
    };
    if (hasCycle) {
      hier.has_cycle = true;
    } else {
      hier.depth = depth;
    }
    hierarchies.push(hier);
  }

  // Handle cycles with no roots (Pure Cycles)
  const remainingNodes = allNodes.filter(n => !processedNodes.has(n));
  if (remainingNodes.length > 0) {
    // Find connected components in remaining
    const visited = new Set<string>();
    for (const node of remainingNodes) {
      if (visited.has(node)) continue;

      const componentNodes: string[] = [];
      const queue = [node];
      visited.add(node);

      while (queue.length > 0) {
        const curr = queue.shift()!;
        componentNodes.push(curr);
        const adj = [
          ...(out_edges.get(curr) || []),
          ...(child_to_parents.get(curr) || [])
        ];
        for (const next of adj) {
          if (!visited.has(next)) {
            visited.add(next);
            queue.push(next);
          }
        }
      }

      const componentRoot = componentNodes.sort()[0];
      hierarchies.push({
        root: componentRoot,
        tree: {},
        has_cycle: true
      });
      componentNodes.forEach(n => processedNodes.add(n));
    }
  }

  const total_trees = hierarchies.filter(h => !h.has_cycle).length;
  const total_cycles = hierarchies.filter(h => h.has_cycle).length;
  
  let largest_tree_root = "";
  let maxDepth = -1;
  hierarchies.forEach(h => {
    if (!h.has_cycle && h.depth !== undefined) {
      if (h.depth > maxDepth) {
        maxDepth = h.depth;
        largest_tree_root = h.root;
      } else if (h.depth === maxDepth) {
        if (!largest_tree_root || h.root < largest_tree_root) {
          largest_tree_root = h.root;
        }
      }
    }
  });

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  };
}

async function startServer() {
  // API route
  app.post("/bfhl", (req, res) => {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: "Invalid request body. 'data' array is required." });
    }
    const result = processGraph(data);
    res.json(result);
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
