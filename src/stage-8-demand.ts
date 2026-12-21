// Step 8 — Demand.
//
// Input:  the PDG (Step 6, new). NOTHING else — no CFG, no RD, no catalog, and no shapes:
//         Step 7 is skipped and nothing here reads it.
// Output: demanded ⊆ the PDG's nodes.
//
// THE SPECIFICATION FOR THIS ROUND IS, IN FULL:
//
//     ## Step 8 — Demand
//     assume that all the nodes are demanded.
//
// So this stage computes nothing: `demanded` is the PDG's node set. The `assumed` flag on
// the result says so, and nothing downstream may read an assumed demand as a slice.
//
// What is being assumed away is a backward program slice (Weiser 1984) from the action
// nodes, as reachability on the PDG. When it is implemented, ONLY the body below changes:
//
//     demanded := ∅;  work := the act nodes
//     while work ≠ ∅:
//         v := pop(work)
//         if v ∈ demanded: continue
//         demanded := demanded ∪ {v}
//         for each edge u → v in the PDG:  push(work, u)     -- value and governs alike
//
// The assumption is SOUND: demanding everything only ever keeps a node the slice would
// drop, never drops one it would keep. What it loses is the first minimisation — an
// undemanded node still has to be placed, and a node with inputs from two parties can only
// go to the platform, dragging its inputs across for a value nobody reads. MEASURED on the
// corpus (21 Oct): the slice would keep 1068 of 5504 PDG nodes, and 224 of the 286 segments
// that build a PDG have no act node at all, so there the slice would keep nothing.

import type { Demand, Pdg } from './types.js';

// Step 8's output type lives in types.ts, the shared module; re-exported here.
export type { Demand };

export function demand(pdg: Pdg): Demand {
  // A COPY, not the PDG's own set: the slice that replaces this must be free to be smaller
  // without anything else changing underneath it.
  return { demanded: new Set(pdg.nodes), assumed: true };
}

// ---------- printing ----------

export function printDemand(r: Demand): string {
  return [
    `${r.demanded.size} nodes demanded`,
    r.assumed
      ? '  ASSUMED: "all the nodes are demanded" — this is not a backward slice, and no'
        + ' node has been dropped'
      : '  computed by backward slice from the act nodes',
  ].join('\n');
}
