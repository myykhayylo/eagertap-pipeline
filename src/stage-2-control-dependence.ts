// Step 2 — Control dependence.
//
// Input:  the CFG (Step 1), with its single program exit.
// Output: on every node n, CD(n): the nodes n is control-dependent on.
//
// "n is control-dependent on m iff m has a successor s such that every path from s to the
//  exit passes through n, and another successor with a path to the exit that avoids n."
//
// Standard Ferrante–Ottenstein–Warren via post-dominators. Two passes: one fixpoint for
// PDOM, then a read-off over the post-dominator tree with no iteration. The spec allows
// Lengauer–Tarjan on the reversed graph in place of the fixpoint; nothing downstream sees
// the difference, so the boring version is here.

import type { Cfg, ControlDependence, NodeId } from './types.js';

// Step 2's output type lives in types.ts, the shared module; re-exported here.
export type { ControlDependence };

export function controlDependence(cfg: Cfg): ControlDependence {
  const pdom = postDominators(cfg);
  const ipdom = immediatePostDominators(cfg, pdom);
  const cd = readOff(cfg, pdom, ipdom);
  return { pdom, ipdom, cd };
}

// ---------- pass 1: the post-dominator fixpoint ----------
//
//   PDOM(exit) := {exit};  PDOM(n) := all nodes for n ≠ exit
//   repeat until no change:  PDOM(n) := {n} ∪ ⋂ { PDOM(s) : s a successor of n }

function postDominators(cfg: Cfg): Map<NodeId, Set<NodeId>> {
  const all = cfg.nodes.map((n) => n.id);
  const pdom = new Map<NodeId, Set<NodeId>>();
  for (const id of all) pdom.set(id, id === cfg.exit ? new Set([id]) : new Set(all));

  // A node with no successors other than the exit: ⋂ over the empty set is every node, so
  // PDOM stays the full set. That is the right answer for a node that cannot reach the exit.
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of all) {
      if (id === cfg.exit) continue;
      const succ = cfg.succ.get(id) ?? [];
      if (succ.length === 0) continue;

      let next: Set<NodeId> | null = null;
      for (const s of succ) {
        const ps = pdom.get(s)!;
        next = next === null ? new Set(ps) : intersect(next, ps);
      }
      next!.add(id);
      if (!sameSet(next!, pdom.get(id)!)) { pdom.set(id, next!); changed = true; }
    }
  }
  return pdom;
}

const intersect = (a: Set<NodeId>, b: ReadonlySet<NodeId>): Set<NodeId> => {
  const out = new Set<NodeId>();
  for (const x of a) if (b.has(x)) out.add(x);
  return out;
};

const sameSet = (a: ReadonlySet<NodeId>, b: ReadonlySet<NodeId>): boolean => {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
};

// ---------- the post-dominator tree ----------
//
// "ipdom(n) is the element of PDOM(n) \ {n} that is post-dominated by every other element."

function immediatePostDominators(
  cfg: Cfg, pdom: ReadonlyMap<NodeId, ReadonlySet<NodeId>>,
): Map<NodeId, NodeId | null> {
  const ipdom = new Map<NodeId, NodeId | null>();
  for (const node of cfg.nodes) {
    const n = node.id;
    const candidates = [...pdom.get(n)!].filter((c) => c !== n);
    const closest = candidates.find((c) => candidates.every((d) => pdom.get(c)!.has(d)));
    ipdom.set(n, closest ?? null);
  }
  return ipdom;
}

// ---------- pass 2: the read-off, no iteration ----------
//
//   for each edge m → s with s ∉ PDOM(m):
//       for each n on the tree path from s upward to, but EXCLUDING, ipdom(m):
//           CD(n) := CD(n) ∪ {m}

function readOff(
  cfg: Cfg,
  pdom: ReadonlyMap<NodeId, ReadonlySet<NodeId>>,
  ipdom: ReadonlyMap<NodeId, NodeId | null>,
): Map<NodeId, NodeId[]> {
  const cd = new Map<NodeId, NodeId[]>();
  for (const node of cfg.nodes) cd.set(node.id, []);

  for (const node of cfg.nodes) {
    const m = node.id;
    const stop = ipdom.get(m) ?? null;
    for (const s of cfg.succ.get(m) ?? []) {
      if (pdom.get(m)!.has(s)) continue;          // s post-dominates m: not a decision point

      const seen = new Set<NodeId>();             // the tree has no cycles; this is a belt
      let n: NodeId | null = s;
      while (n !== null && n !== stop && !seen.has(n)) {
        seen.add(n);
        const here = cd.get(n)!;
        if (!here.includes(m)) here.push(m);
        n = ipdom.get(n) ?? null;
      }
    }
  }
  return cd;
}

// ---------- printing ----------

/** One line per node with a non-empty CD. */
export function printControlDependence(cfg: Cfg, r: ControlDependence): string {
  const lines: string[] = [];
  for (const node of cfg.nodes) {
    const on = r.cd.get(node.id) ?? [];
    if (on.length === 0) continue;
    lines.push(`${String(node.id).padStart(3)}  ${node.kind.padEnd(9)} depends on ${on.join(', ')}`);
  }
  return lines.length === 0 ? '    (no node is control-dependent on any other)' : lines.join('\n');
}
