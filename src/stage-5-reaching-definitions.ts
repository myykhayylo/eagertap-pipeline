// Step 5 — Reaching definitions.
//
// Input:  the CFG (Step 1), pt_in (Step 3), and lib(l,|ā|).alias.
//         NOT control dependence: RD has no pc, and no row below reads a guard.
// Output: RD_in / RD_out : Node → Key → ℘(Nodes),  Key := Var ∪ Sites
//
// The textbook reaching-definitions analysis, forward, over a powerset-of-nodes lattice
// ordered by ⊆ and joined by ∪. Two things make it this program's rather than a textbook's:
//
//  * the keys include the HEAP. A site key is written by `set`, by an allocation and by a
//    library call's alias.writes, exactly where Step 3 says the object may be.
//  * every SITE clause is WEAK. `n_s` is one name per EXECUTION of n, so inside a loop it
//    summarises many concrete objects and a kill would discard a write that is still live.
//    A VARIABLE key is strong: after 0.3 rename-apart x is one location and the row
//    definitely overwrites it.
//
// Unlike Step 3's C and Step 4's Γ_site, the site keys here ARE indexed by node. That is
// deliberate and not an inconsistency: "reaches" is a per-program-point relation, and a
// global RD would say every write reaches every read, which makes Step 6's PDG complete.

import { lib as catalogLib } from './catalog.js';
import type {
  Atom, Catalog, CatalogGap, Cfg, CfgNode, NodeId, PointsTo, RdKey, RdState,
  ReachingDefinitions, Site, Stmt,
} from './types.js';

// Step 5's output types live in types.ts, the shared module; re-exported here.
export type { RdKey, RdState, ReachingDefinitions };

/** The site allocated at node n — Step 3's naming, which this stage only reads. */
const siteOf = (n: NodeId): Site => `n${n}_s`;

export function reachingDefinitions(
  cfg: Cfg, pt: PointsTo, catalog: Catalog = {},
): ReachingDefinitions {
  const lib = catalog.lib ?? catalogLib;

  // ---- the key space, so RD_in and RD_out are TOTAL from the start ----
  //
  // Every variable some node defines, and every site Step 3 declared. A key that is only
  // ever READ needs no entry: the lookup for it is ∅, which is the right answer.
  const keys = new Set<RdKey>(pt.sites);
  for (const n of cfg.nodes) {
    for (const x of n.defined) keys.add(x);
    const x = n.stmt === null ? undefined : assigned(n.stmt);
    if (x !== undefined) keys.add(x);
  }

  const rdIn = new Map<NodeId, Map<RdKey, Set<NodeId>>>();
  const rdOut = new Map<NodeId, Map<RdKey, Set<NodeId>>>();
  const blank = (): Map<RdKey, Set<NodeId>> =>
    new Map([...keys].map((k) => [k, new Set<NodeId>()]));
  for (const n of cfg.nodes) { rdIn.set(n.id, blank()); rdOut.set(n.id, blank()); }

  const unresolved: CatalogGap[] = [];
  const reported = new Set<string>();
  const report = (what: string, pos: Stmt['pos'] | null, why: string): void => {
    if (reported.has(what)) return;
    reported.add(what);
    unresolved.push({ what, pos, why });
  };

  // ---- the three operations every row is written in ----

  let changed = false;
  const NO_SITES: ReadonlySet<Site> = new Set();

  /** RD_out(n)(k) = {n}.  A VARIABLE key only. */
  const strong = (m: Map<RdKey, Set<NodeId>>, k: RdKey, n: NodeId): void => {
    const was = m.get(k);
    if (was !== undefined && was.size === 1 && was.has(n)) return;
    m.set(k, new Set([n]));
    changed = true;
  };

  /** RD_out(n)(k) = RD_in(n)(k) ∪ {n}.  Every SITE key, in every row. */
  const weak = (m: Map<RdKey, Set<NodeId>>, k: RdKey, n: NodeId): void => {
    let set = m.get(k);
    if (set === undefined) { set = new Set(); m.set(k, set); changed = true; }
    if (!set.has(n)) { set.add(n); changed = true; }
  };

  const merge = (into: Map<RdKey, Set<NodeId>>, from: Map<RdKey, Set<NodeId>>): void => {
    for (const [k, set] of from) {
      let here = into.get(k);
      if (here === undefined) { here = new Set(); into.set(k, here); changed = true; }
      for (const n of set) if (!here.has(n)) { here.add(n); changed = true; }
    }
  };

  // ---- what Step 3 tells this stage ----

  /** pt_in(n)⟦a⟧ */
  const pointsAt = (node: CfgNode, a: Atom | string | undefined): ReadonlySet<Site> => {
    const name = typeof a === 'string' ? a
      : a !== undefined && a.atom === 'var' ? a.name : undefined;
    if (name === undefined) return NO_SITES;
    return pt.ptIn.get(node.id)?.get(name) ?? NO_SITES;
  };

  /** Everything reachable from a set of sites, closed under C. */
  const reach = (from: Iterable<Site>): Set<Site> => {
    const out = new Set<Site>(from);
    const work = [...out];
    while (work.length > 0) {
      for (const s of pt.c.get(work.pop()!) ?? []) if (!out.has(s)) { out.add(s); work.push(s); }
    }
    return out;
  };

  /**
   * The sites `descend(n_s, src(P).attributes)` allocated at a source node: Step 3 named
   * them by the PATH below the payload, so they are exactly the sites under this root. Read
   * off Step 3's own output rather than re-running `descend` here — the two must agree, and
   * only one of them may own the naming.
   */
  const payloadSites = (node: CfgNode): Site[] => {
    const root = siteOf(node.id);
    return [root, ...[...pt.sites].filter((s) => s.startsWith(`${root}_`))];
  };

  // ---- BLOCK 2: the transfers ----

  const transfer = (
    node: CfgNode, inM: Map<RdKey, Set<NodeId>>, outM: Map<RdKey, Set<NodeId>>,
  ): void => {
    // The FRAME, once and for all: every key the row does not mention passes through.
    merge(outM, inM);

    const n = node.id;

    // A copy's binding nodes are told by their KIND, not by a null stmt: Step 1 gives a
    // `return` node its statement, and the binding ret_f@c := a IS its transfer.
    if (node.kind === 'entry' || node.kind === 'exit' || node.kind === 'return'
        || node.kind === 'join') {
      binding(node, outM);
      return;
    }

    // The call node of a PROGRAM function only invokes: RD_out(n) = RD_in(n).
    if (node.transfer === 'identity') return;

    const s = node.stmt;
    if (s === null) return;

    switch (s.s) {
      case 'copy': case 'binary': case 'unary': case 'getField': case 'getIndex':
        strong(outM, s.target, n);
        return;

      case 'object': case 'array':
        strong(outM, s.target, n);
        weak(outM, siteOf(n), n);
        return;

      case 'source':
        strong(outM, s.target, n);
        // the payload site, the object and array sites, and each array's element site
        for (const site of payloadSites(node)) weak(outM, site, n);
        return;

      case 'setField':
        for (const site of pointsAt(node, s.object)) weak(outM, site, n);
        return;

      case 'call':
        if (s.program) return;        // a copy's nodes carry the transfers
        libraryCall(node, s, outM);
        return;

      case 'act': case 'if': case 'while':
        return;                       // defines nothing

      case 'return':
        return;                       // unreachable: taken by its kind, above
    }
  };

  /** The binding nodes of a program-function copy. All three are STRONG: variable keys. */
  const binding = (node: CfgNode, outM: Map<RdKey, Set<NodeId>>): void => {
    if (node.kind === 'entry') {
      // RD_out(e_f@n)(pᵢ@n) = {e_f@n}. The program's own entry defines nothing.
      for (const p of node.defined) strong(outM, p, node.id);
      return;
    }
    if (node.kind === 'return' || node.kind === 'exit') {
      // RD_out(m)(ret_f@n) = {m}, at a VALUED and at a BARE return alike: a bare return
      // binds ret_f@n to nothing, and binding it to nothing is still defining it.
      // RD_out(x_f@n)(x) = {x_f@n}.
      const x = node.defined[0];
      if (x !== undefined) strong(outM, x, node.id);
      return;
    }
    // join: defines nothing
  };

  const libraryCall = (
    node: CfgNode, s: Stmt & { s: 'call' }, outM: Map<RdKey, Set<NodeId>>,
  ): void => {
    const n = node.id;
    strong(outM, s.target, n);

    const row = lib(s.callee, s.args.length);
    if (row === undefined || row.alias.result === null) {
      report(`${s.callee}/${s.args.length}`, s.pos,
        row === undefined ? 'no entry' : 'alias.result not populated');
      // Sound for ANY row it may turn out to be: the call may allocate, and may write
      // through its arguments into anything they REACH. Exactly what Step 3's own fallback
      // assumes, so the two stay consistent.
      weak(outM, siteOf(n), n);
      const from = new Set<Site>();
      for (const a of s.args) for (const site of pointsAt(node, a)) from.add(site);
      for (const site of reach(from)) weak(outM, site, n);
      return;
    }

    // The RESULT clause — exactly one of the three applies.
    const r = row.alias.result;
    if (r.clause === 'newObject') weak(outM, siteOf(n), n);
    // `scalar`: the call allocates nothing — no site clause.
    // `sameAs i`: the result is a reference that already existed and n writes no contents
    // through it — no site clause. `reachable …` says what n_s POINTS AT, which is not a
    // write, so it plays no part here either.

    // The WRITES clause — INDEPENDENT of the result clause: a call may both allocate and
    // write. Only the POSITION written matters; what becomes reachable from it is Step 3's.
    for (const i of Object.keys(row.alias.writes))
      for (const site of pointsAt(node, s.args[Number(i) - 1])) weak(outM, site, n);
  };

  // ---- BLOCK 1: one least fixpoint, by Kleene iteration from λk. ∅ ----

  let rounds = 0;
  do {
    changed = false;
    for (const node of cfg.nodes) {
      const inM = rdIn.get(node.id)!;
      for (const m of cfg.pred.get(node.id) ?? [])      // RD_in(n) = ⋃ RD_out(m)
        merge(inM, rdOut.get(m)!);
      transfer(node, inM, rdOut.get(node.id)!);
    }
    rounds++;
  } while (changed && rounds < 10_000);

  return { rdIn, rdOut, keys, unresolved };
}

/** The variable a statement assigns, if it assigns one. */
function assigned(s: Stmt): string | undefined {
  switch (s.s) {
    case 'source': case 'binary': case 'unary': case 'call': case 'copy':
    case 'object': case 'array': case 'getField': case 'getIndex':
      return s.target;
    case 'setField': case 'act': case 'if': case 'while': case 'return':
      return undefined;
  }
}

// ---------- printing ----------

export function printReachingDefinitions(cfg: Cfg, r: ReachingDefinitions): string {
  const lines: string[] = ['RD_in at each node (only the keys that have a definition)'];
  for (const n of cfg.nodes) {
    const state = r.rdIn.get(n.id);
    const shown = [...(state?.keys() ?? [])].sort()
      .filter((k) => (state!.get(k)?.size ?? 0) > 0)
      .map((k) => `${k} <- { ${[...state!.get(k)!].sort((a, b) => a - b).join(', ')} }`);
    lines.push(`  ${String(n.id).padStart(3)}  ${n.kind.padEnd(9)} ${shown.join('   ') || '-'}`);
  }
  if (r.unresolved.length > 0) {
    lines.push('no usable catalog row (handled conservatively)');
    for (const u of r.unresolved) lines.push(`  ${u.what}  — ${u.why}`);
  }
  return lines.join('\n');
}
