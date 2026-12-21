// Step 3 — Points-to.
//
// Input:  the CFG (Step 1), plus lib(l,|ā|).alias and src(P).attributes.
// Output: pt_in / pt_out : Node → Var → ℘(Sites)
//         C              : Site → ℘(Sites)      ONE map, no node index, never killed
//
// A standard flow-sensitive, allocation-site-based, FIELD-INSENSITIVE points-to analysis:
// Andersen-style inclusion constraints run as a forward dataflow. `pt` is per node; `C` is a
// single global map solved SIMULTANEOUSLY with it. Because C carries no node index, every
// C-clause is `⊔=` — there is no in-state to kill.

import { lib as catalogLib, src as catalogSrc } from './catalog.js';
import type {
  Atom, Attribute, Catalog, Cfg, CfgNode, NodeId, PointsTo, Pos, PtMap, Site, Stmt,
} from './types.js';

// Step 3's output types live in types.ts, the shared module; re-exported here.
export type { Catalog, PointsTo, PtMap, Site };

/** The site allocated at node n. Attribute sites are PATHS below it. */
export const siteOf = (n: NodeId): Site => `n${n}_s`;

export interface Unresolved {
  readonly name: string;
  readonly arity: number;
  readonly pos: Pos;
  readonly why: 'no entry' | 'alias.result not populated';
}

export function pointsTo(cfg: Cfg, catalog: Catalog = {}): PointsTo {
  const lib = catalog.lib ?? catalogLib;
  const src = catalog.src ?? catalogSrc;

  const ptIn = new Map<NodeId, Map<string, Set<Site>>>();
  const ptOut = new Map<NodeId, Map<string, Set<Site>>>();
  for (const n of cfg.nodes) { ptIn.set(n.id, new Map()); ptOut.set(n.id, new Map()); }
  const c = new Map<Site, Set<Site>>();
  const sites = new Set<Site>();
  const unresolved: Unresolved[] = [];

  // ---- the two little operations everything is written in ----

  const get = (m: Map<string, Set<Site>>, x: string): Set<Site> => m.get(x) ?? new Set();
  /** pt_in(n)⟦a⟧ — a literal leads to no object. */
  const of = (m: Map<string, Set<Site>>, a: Atom | undefined): Set<Site> =>
    a === undefined || a.atom !== 'var' ? new Set() : new Set(get(m, a.name));

  let changed = false;
  const assign = (m: Map<string, Set<Site>>, x: string, to: ReadonlySet<Site>): void => {
    const was = m.get(x);
    if (was !== undefined && was.size === to.size && [...to].every((s) => was.has(s))) return;
    m.set(x, new Set(to));
    changed = true;
  };
  /** Declare a site. C is total over the declared sites, with ∅ for a leaf. */
  const declare = (s: Site): Set<Site> => {
    let set = c.get(s);
    if (set === undefined) { set = new Set(); c.set(s, set); sites.add(s); changed = true; }
    return set;
  };
  /** C(s) ⊔= more.  Never a kill: C has no node index. */
  const addC = (s: Site, more: Iterable<Site>): void => {
    const set = declare(s);
    for (const x of more) if (!set.has(x)) { set.add(x); changed = true; }
  };
  const union = (sets: Iterable<Set<Site>>): Set<Site> => {
    const out = new Set<Site>();
    for (const s of sets) for (const x of s) out.add(x);
    return out;
  };
  /** ⋃ { C(s) : s ∈ from } */
  const through = (from: Iterable<Site>): Set<Site> => {
    const out = new Set<Site>();
    for (const s of from) for (const x of c.get(s) ?? []) out.add(x);
    return out;
  };
  /** Everything reachable from a set of sites, closed under C. */
  const reach = (from: Iterable<Site>): Set<Site> => {
    const out = new Set<Site>(from);
    const work = [...out];
    while (work.length > 0) {
      for (const x of c.get(work.pop()!) ?? []) if (!out.has(x)) { out.add(x); work.push(x); }
    }
    return out;
  };

  // ---- a source's attribute sites ----
  //
  // descend(s, attrs): a site's name is the PATH from the allocating node to the attribute,
  // so two attributes sharing a leaf name never collide.

  const descend = (s: Site, attrs: readonly Attribute[]): void => {
    for (const a of attrs) {
      const child: Site = `${s}_${a.name}`;
      if (a.kind === 'object') {
        addC(s, [child]);
        declare(child);                   // it exists even when every field is a scalar
        descend(child, a.children);
      } else if (a.kind === 'array') {
        addC(s, [child]);                 // the array itself
        const element: Site = `${child}_·`;
        addC(child, [element]);           // ONE site for all its elements
        declare(element);
        descend(element, a.children);     // children are the ELEMENT's attributes
      }
      // a scalar attribute allocates nothing
    }
  };

  // ---- the node transfer ----

  const transfer = (node: CfgNode, inM: Map<string, Set<Site>>, outM: Map<string, Set<Site>>): void => {
    // Start from the in-state: the frame. Every row below names only what it changes.
    for (const [x, set] of inM) assign(outM, x, set);

    // The call node of a PROGRAM function only invokes: Step 1 stamped it `identity`.
    if (node.transfer === 'identity') return;

    const s = node.stmt;
    if (s === null) { synthetic(node, inM, outM); return; }

    switch (s.s) {
      case 'object':
        assign(outM, s.target, new Set([siteOf(node.id)]));
        declare(siteOf(node.id));
        addC(siteOf(node.id), union(s.fields.map((f) => of(inM, f.value))));
        return;

      case 'array':
        assign(outM, s.target, new Set([siteOf(node.id)]));
        declare(siteOf(node.id));
        addC(siteOf(node.id), union(s.elements.map((e) => of(inM, e))));
        return;

      case 'copy':
        assign(outM, s.target, of(inM, s.value));
        return;

      case 'binary': case 'unary':
        // && and || became `if` in 0.4, so an operator always yields a scalar.
        assign(outM, s.target, new Set());
        return;

      case 'getField': case 'getIndex':
        // FIELD-INSENSITIVE: the field name is not read.
        assign(outM, s.target, through(get(inM, s.object)));
        return;

      case 'setField':
        for (const site of get(inM, s.object)) addC(site, of(inM, s.value));
        return;

      case 'source': {
        const site = siteOf(node.id);
        assign(outM, s.target, new Set([site]));
        declare(site);                    // the payload exists even with no attributes
        const entry = src(s.party);
        if (entry !== undefined) descend(site, entry.attributes);
        return;
      }

      case 'call':
        if (s.program) return;            // a copy's nodes carry the transfers
        libraryCall(node, s, inM, outM);
        return;

      case 'act': case 'if': case 'while': case 'return':
        return;                           // define nothing
    }
  };

  /** The synthetic binding nodes Step 1 made for a program-function copy. */
  const synthetic = (node: CfgNode, inM: Map<string, Set<Site>>, outM: Map<string, Set<Site>>): void => {
    if (node.kind === 'entry') {
      // pt_out(e_f@n)(pᵢ) = pt_in(e_f@n)⟦aᵢ⟧   — PAIRWISE, m parameters from m arguments
      node.defined.forEach((p, i) => { assign(outM, p, of(inM, node.atoms[i])); });
      return;
    }
    if (node.kind === 'exit' || node.kind === 'return') {
      // the exit binds x from ret_f@n; a return binds ret_f@n from its atom (none -> ∅)
      const target = node.defined[0];
      if (target !== undefined) assign(outM, target, of(inM, node.atoms[0]));
      return;
    }
    // join, the program entry and exit: unchanged
  };

  const libraryCall = (
    node: CfgNode, s: Stmt & { s: 'call' },
    inM: Map<string, Set<Site>>, outM: Map<string, Set<Site>>,
  ): void => {
    const site = siteOf(node.id);
    const arg = (i: number): Set<Site> => of(inM, s.args[i - 1]);   // position 1 is the first
    const row = lib(s.callee, s.args.length);

    if (row === undefined || row.alias.result === null) {
      conservative(node, s, inM, outM);
      if (!unresolved.some((u) => u.name === s.callee && u.arity === s.args.length))
        unresolved.push({
          name: s.callee, arity: s.args.length, pos: s.pos,
          why: row === undefined ? 'no entry' : 'alias.result not populated',
        });
      return;
    }

    // the RESULT clause — exactly one of the three applies
    const r = row.alias.result;
    if (r.clause === 'scalar') assign(outM, s.target, new Set());
    else if (r.clause === 'sameAs') assign(outM, s.target, arg(r.position));
    else {
      assign(outM, s.target, new Set([site]));
      declare(site);
      addC(site, union(r.reachable.map(arg)));
    }

    // the WRITES clause — for each entry, INDEPENDENTLY of the result clause
    for (const [i, js] of Object.entries(row.alias.writes)) {
      const value = union(js.map(arg));
      for (const target of arg(Number(i))) addC(target, value);
    }
  };

  /**
   * No usable row. Sound for ANY row it might turn out to be: the result may be a fresh
   * object or any argument, the fresh object may hold anything the arguments reach, and the
   * call may write anywhere they reach.
   */
  const conservative = (
    node: CfgNode, s: Stmt & { s: 'call' },
    inM: Map<string, Set<Site>>, outM: Map<string, Set<Site>>,
  ): void => {
    const site = siteOf(node.id);
    const args = union(s.args.map((a) => of(inM, a)));
    const all = reach(args);
    assign(outM, s.target, new Set([site, ...args]));
    declare(site);
    addC(site, all);
    for (const target of all) addC(target, all);
  };

  // ---- Block 1: the two least fixpoints, solved simultaneously ----

  let guard = 0;
  do {
    changed = false;
    for (const node of cfg.nodes) {
      const inM = ptIn.get(node.id)!;
      for (const m of cfg.pred.get(node.id) ?? [])          // pt_in(n) = ⊔ pt_out(m)
        for (const [x, set] of ptOut.get(m)!) {
          let here = inM.get(x);
          if (here === undefined) { here = new Set(); inM.set(x, here); changed = true; }
          for (const site of set) if (!here.has(site)) { here.add(site); changed = true; }
        }
      transfer(node, inM, ptOut.get(node.id)!);
    }
    guard++;
  } while (changed && guard < 10_000);

  return { ptIn, ptOut, c, sites, unresolved };
}

// ---------- printing ----------

export function printPointsTo(cfg: Cfg, r: PointsTo): string {
  const lines: string[] = [];
  const out = r.ptOut.get(cfg.exit) ?? r.ptIn.get(cfg.exit);
  const vars = [...(r.ptIn.get(cfg.exit)?.keys() ?? [])].sort();
  lines.push('pt at the program exit');
  for (const x of vars) {
    const set = [...(r.ptIn.get(cfg.exit)?.get(x) ?? [])];
    if (set.length > 0) lines.push(`  ${x} -> { ${set.sort().join(', ')} }`);
  }
  if (out === undefined || vars.length === 0) lines.push('  (no reference leads to an object)');
  lines.push('C — the contents of each site');
  for (const s of [...r.c.keys()].sort())
    lines.push(`  C(${s}) = { ${[...r.c.get(s)!].sort().join(', ')} }`);
  if (r.unresolved.length > 0) {
    lines.push('calls with no usable catalog row (handled conservatively)');
    for (const u of r.unresolved) lines.push(`  ${u.name}/${u.arity}  — ${u.why}`);
  }
  return lines.join('\n');
}
