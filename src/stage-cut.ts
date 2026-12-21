// Cut.
//
// Input:  the network.
// Output: a minimum s–t cut, as the partition (S, T) — S the SERVICE side, T the PLATFORM
//         side — together with the edges it severs and what they cost.
//
// Maximum flow by Edmonds–Karp, then the SINK-SIDE cut: T is what can still reach t in the
// residual graph, and S is everything else. That is the canonical minimum cut with the
// LARGEST S, so the readout is deterministic when several minimum cuts cost the same — and
// among those it is the one that computes as much as possible at the service.
//
// The choice matters. The source-side cut (S = what s still reaches) is the other canonical
// answer and costs exactly the same, but on a tie it leaves the work at the platform: for
//     filename = Url ; filename = filename.substr(…) ; act(filename)
// both "send the raw Url" and "send the trimmed filename" cost one string, and the
// source-side cut takes the first — the platform then does the string surgery AND sees the
// raw URL. The sink-side cut takes the second. The cost model cannot separate them, because
// every string prices the same whatever it holds, so the tie-break is where the preference
// has to live.
//
// An ∞ edge is a CONSTRAINT, not a price, and is given a capacity larger than every finite
// edge put together. If the maximum flow reaches that, every s–t cut severs an ∞ edge and no
// split of this program exists in this mode — reported, never rounded off to a number.

import type { CutResult, NetEdge, NetVertex, Network } from './types.js';

export type { CutResult };

export function cut(net: Network): CutResult {
  const finite = net.edges.filter((e) => Number.isFinite(e.capacity));
  const BIG = 1 + finite.reduce((a, e) => a + e.capacity, 0);

  // ---- the residual graph, with parallel edges added up ----

  const ids = new Map<NetVertex, number>();
  const names: NetVertex[] = [];
  for (const v of [...net.vertices].sort()) { ids.set(v, names.length); names.push(v); }
  const n = names.length;

  const cap: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const adjacent: number[][] = Array.from({ length: n }, () => []);
  const touch = (a: number, b: number): void => {
    if (!adjacent[a]!.includes(b)) adjacent[a]!.push(b);
    if (!adjacent[b]!.includes(a)) adjacent[b]!.push(a);
  };
  for (const e of net.edges) {
    const a = ids.get(e.from);
    const b = ids.get(e.to);
    if (a === undefined || b === undefined || a === b) continue;
    cap[a]![b]! += Number.isFinite(e.capacity) ? e.capacity : BIG;
    touch(a, b);
  }

  const s = ids.get('s');
  const t = ids.get('t');
  if (s === undefined || t === undefined)
    return { ok: false, reason: 'the network has no s or no t' };

  // ---- Edmonds–Karp ----

  let flow = 0;
  for (;;) {
    const parent = new Array<number>(n).fill(-1);
    parent[s] = s;
    const queue = [s];
    while (queue.length > 0 && parent[t] === -1) {
      const u = queue.shift()!;
      for (const v of [...adjacent[u]!].sort((a, b) => a - b)) {
        if (parent[v] !== -1 || cap[u]![v]! <= 0) continue;
        parent[v] = u;
        queue.push(v);
      }
    }
    if (parent[t] === -1) break;

    let bottleneck = Infinity;
    for (let v = t; v !== s; v = parent[v]!) bottleneck = Math.min(bottleneck, cap[parent[v]!]![v]!);
    for (let v = t; v !== s; v = parent[v]!) {
      cap[parent[v]!]![v]! -= bottleneck;
      cap[v]![parent[v]!]! += bottleneck;
    }
    flow += bottleneck;
    if (flow >= BIG) break;
  }

  if (flow >= BIG)
    return {
      ok: false,
      reason: 'every s–t cut severs an ∞ edge, so no split of this program exists: '
        + 'something that must be computed at a service is needed where it cannot be sent',
    };

  // ---- the sink-side cut: T is what can still REACH t in the residual graph ----
  //
  // Walked backwards from t: v ∈ T iff some residual edge v → w has w ∈ T. Everything else
  // is S, which makes S as large as a minimum cut allows — as much computed at the service
  // as the price permits. A vertex that is tied to nothing at all cannot reach t and so
  // falls to S; it is dead code either way, and no ∞ edge can leave S, because this
  // partition is a minimum cut and a minimum cut here is finite.

  const reachesSink = new Array<boolean>(n).fill(false);
  reachesSink[t] = true;
  const queue = [t];
  while (queue.length > 0) {
    const w = queue.shift()!;
    for (const v of [...adjacent[w]!].sort((a, b) => a - b))
      if (!reachesSink[v] && cap[v]![w]! > 0) { reachesSink[v] = true; queue.push(v); }
  }

  const S = new Set<NetVertex>();
  const T = new Set<NetVertex>();
  for (let i = 0; i < n; i++) (reachesSink[i] ? T : S).add(names[i]!);

  const severed: NetEdge[] = net.edges.filter((e) => S.has(e.from) && T.has(e.to));
  return { ok: true, S, T, cut: severed, value: severed.reduce((a, e) => a + e.capacity, 0) };
}

// ---------- printing ----------

export function printCut(net: Network, r: CutResult): string {
  if (!r.ok) return `NO SPLIT — ${r.reason}`;
  const lines = [
    `cut value ${r.value}`,
    `service side (S): ${[...r.S].filter((v) => v !== 's').sort().join(', ') || '(empty)'}`,
    `platform side (T): ${[...r.T].filter((v) => v !== 't').sort().join(', ') || '(empty)'}`,
    'severed, and what each costs',
  ];
  for (const e of r.cut) {
    const label = net.nodeOf.has(e.from) ? `${e.from} (node ${net.nodeOf.get(e.from)})` : e.from;
    lines.push(`  ${label} -> ${e.to}   ${e.capacity}`);
  }
  if (r.cut.length === 0) lines.push('  (nothing crosses)');
  return lines.join('\n');
}
