// Step 4 — Origins.
//
// Input:  the CFG (Step 1), CD (Step 2), pt_in/pt_out (Step 3),
//         plus src(P).term and lib(l,|ā|).origin.
// Output: Γ_in / Γ_out : Node → Var → term      the REFERENCE's provenance
//         Γ_site       : Site → term            ONE map, no node index, never killed:
//                                               the object's CONTENTS
//         pc           : Node → term            the implicit flow
//         term         : Node → term            what Network and Cut read
//
// A forward dataflow analysis in the standard framework: the dataflow form of a
// flow-sensitive information-flow type system (Hunt and Sands 2006; Denning's lattice
// model), with implicit flows through the program counter. The lattice is ℘(Party), ordered
// by ⊆, joined by ∪, bottom ∅ — finite, so the least fixpoint is reached.
//
// Γ, Γ_site and pc are THREE maps solved in ONE chaotic iteration, not three passes. pc is
// in the loop because a `while` header is control-dependent on ITSELF: pc(h) reads lab(h),
// which reads Γ_in(h), which reads the body, whose nodes read pc(h). Recursing on that
// definition does not terminate; iterating it does.

import { lib as catalogLib, src as catalogSrc } from './catalog.js';
import type {
  Atom, Catalog, Cfg, CfgNode, ControlDependence, GammaMap, NodeId, Origins,
  OriginUnresolved, PointsTo, Pos, Site, Stmt, TermExpr, TermSet,
} from './types.js';

// Step 4's output types live in types.ts, the shared module; re-exported here.
export type { GammaMap, Origins, OriginUnresolved, TermSet };

/** The site allocated at node n — Step 3's naming, which this stage only reads. */
const siteOf = (n: NodeId): Site => `n${n}_s`;

const TAP = 'TAP';

export function origins(
  cfg: Cfg, cd: ControlDependence, pt: PointsTo, catalog: Catalog = {},
): Origins {
  const lib = catalog.lib ?? catalogLib;
  const src = catalog.src ?? catalogSrc;

  const gammaIn = new Map<NodeId, Map<string, Set<string>>>();
  const gammaOut = new Map<NodeId, Map<string, Set<string>>>();
  const pc = new Map<NodeId, Set<string>>();
  for (const n of cfg.nodes) {
    gammaIn.set(n.id, new Map()); gammaOut.set(n.id, new Map()); pc.set(n.id, new Set());
  }

  // Γ_site is TOTAL over the sites Step 3 declared: a site with no label is ∅, not absent.
  const gammaSite = new Map<Site, Set<string>>();
  for (const s of pt.sites) gammaSite.set(s, new Set());

  const unresolved: OriginUnresolved[] = [];
  const reported = new Set<string>();
  const report = (what: string, pos: Pos | null, why: string): void => {
    if (reported.has(what)) return;
    reported.add(what);
    unresolved.push({ what, pos, why });
  };

  // ---- the operations everything below is written in ----

  let changed = false;
  const NONE: ReadonlySet<string> = new Set();

  const join = (...sets: readonly ReadonlySet<string>[]): Set<string> => {
    const out = new Set<string>();
    for (const s of sets) for (const a of s) out.add(a);
    return out;
  };

  /** Γ(x), or ∅ — the map is partial, the function it denotes is not. */
  const varOf = (m: Map<string, Set<string>>, x: string): ReadonlySet<string> =>
    m.get(x) ?? NONE;

  /** Γ_in(n)⟦a⟧ — total on a ::= x | k; a literal carries nobody's data. */
  const atomOf = (m: Map<string, Set<string>>, a: Atom | undefined): ReadonlySet<string> =>
    a === undefined || a.atom !== 'var' ? NONE : varOf(m, a.name);

  /** Γ(x) := t. A VARIABLE key may be strongly updated; a site key never may. */
  const assign = (m: Map<string, Set<string>>, x: string, t: ReadonlySet<string>): void => {
    const was = m.get(x);
    if (was !== undefined && was.size === t.size && [...t].every((a) => was.has(a))) return;
    m.set(x, new Set(t));
    changed = true;
  };

  /** Γ(x) ⊔= t — the bare `return` row, the one weak update on a variable key. */
  const weaken = (m: Map<string, Set<string>>, x: string, t: ReadonlySet<string>): void => {
    let set = m.get(x);
    if (set === undefined) { set = new Set(); m.set(x, set); changed = true; }
    for (const a of t) if (!set.has(a)) { set.add(a); changed = true; }
  };

  /** Γ(s) ⊔= t.  Never a kill: Γ_site has no node index. */
  const addSite = (s: Site, t: ReadonlySet<string>): void => {
    let set = gammaSite.get(s);
    if (set === undefined) { set = new Set(); gammaSite.set(s, set); changed = true; }
    for (const a of t) if (!set.has(a)) { set.add(a); changed = true; }
  };

  // ---- what Step 3 tells this stage ----

  /** pt_in(n)⟦a⟧ */
  const pointsAt = (node: CfgNode, a: Atom | string | undefined): ReadonlySet<Site> => {
    const name = typeof a === 'string' ? a : a !== undefined && a.atom === 'var' ? a.name : undefined;
    if (name === undefined) return NONE as ReadonlySet<Site>;
    return pt.ptIn.get(node.id)?.get(name) ?? (NONE as ReadonlySet<Site>);
  };

  /** ⊔ { Γ(s) : s ∈ pt_in(n)(y) } — ONE level. The contents, not their closure. */
  const contents = (node: CfgNode, y: string): Set<string> => {
    const out = new Set<string>();
    for (const s of pointsAt(node, y)) for (const a of gammaSite.get(s) ?? []) out.add(a);
    return out;
  };

  /** Everything reachable from a set of sites, closed under C. Used only by the fallback. */
  const reach = (from: Iterable<Site>): Set<Site> => {
    const out = new Set<Site>(from);
    const work = [...out];
    while (work.length > 0) {
      for (const s of pt.c.get(work.pop()!) ?? []) if (!out.has(s)) { out.add(s); work.push(s); }
    }
    return out;
  };

  // ---- pc, inside the fixpoint ----

  const guardOf = (m: CfgNode): Atom | undefined => {
    if (m.stmt !== null && (m.stmt.s === 'if' || m.stmt.s === 'while')) return m.stmt.guard;
    if (m.structure !== null && m.structure.of !== 'call') return m.structure.guard;
    return undefined;   // no other node kind has a lab
  };

  /** pc(n) ⊔= ⊔ { lab(m) ⊔ pc(m) : m ∈ CD(n) }, accumulated — it only grows. */
  const refreshPc = (node: CfgNode): void => {
    const here = pc.get(node.id)!;
    for (const id of cd.cd.get(node.id) ?? []) {
      const m = cfg.nodes[id];
      if (m === undefined) continue;
      const g = guardOf(m);
      const lab = g === undefined ? NONE : atomOf(gammaIn.get(m.id)!, g);
      for (const a of lab) if (!here.has(a)) { here.add(a); changed = true; }
      for (const a of pc.get(m.id) ?? []) if (!here.has(a)) { here.add(a); changed = true; }
    }
  };

  // ---- BLOCK 2: the transfers ----

  const transfer = (
    node: CfgNode, inM: Map<string, Set<string>>, outM: Map<string, Set<string>>,
  ): void => {
    // The FRAME: every row below names only the locations it changes.
    for (const [x, t] of inM) assign(outM, x, t);

    const p = pc.get(node.id)!;

    // A copy's binding nodes are told by their KIND, not by a null stmt: Step 1 gives a
    // `return` node its statement, and the binding ret_f@c := a IS its transfer.
    if (node.kind === 'entry' || node.kind === 'exit' || node.kind === 'return'
        || node.kind === 'join') {
      binding(node, inM, outM, p);
      return;
    }

    // The call node of a PROGRAM function only invokes: Step 1 stamped it `identity`.
    if (node.transfer === 'identity') return;

    const s = node.stmt;
    if (s === null) return;

    switch (s.s) {
      case 'source': {
        const entry = src(s.party);
        if (entry === undefined) report(`src(${s.party})`, s.pos, 'no entry in src.json');
        const t = join(entry === undefined ? NONE : new Set(entry.term), p);
        assign(outM, s.target, t);
        // The payload site AND every attribute site src(P) declares. Step 3 named them by
        // the PATH below the payload, so they are exactly the sites under this root.
        const root = siteOf(node.id);
        addSite(root, t);
        for (const site of pt.sites) if (site.startsWith(`${root}_`)) addSite(site, t);
        return;
      }

      case 'object': {
        const t = join(...s.fields.map((f) => atomOf(inM, f.value)), p);
        assign(outM, s.target, t);
        addSite(siteOf(node.id), t);
        return;
      }

      case 'array': {
        const t = join(...s.elements.map((e) => atomOf(inM, e)), p);
        assign(outM, s.target, t);
        addSite(siteOf(node.id), t);
        return;
      }

      case 'copy':
        assign(outM, s.target, join(atomOf(inM, s.value), p));
        return;

      case 'unary':
        // Unlike Step 3, provenance DOES flow through an operator: the result is a scalar,
        // but it is a scalar computed FROM the operand.
        assign(outM, s.target, join(atomOf(inM, s.operand), p));
        return;

      case 'binary':
        assign(outM, s.target, join(atomOf(inM, s.left), atomOf(inM, s.right), p));
        return;

      case 'getField':
        // Reading through a reference reveals BOTH: Γ(y), and the contents it leads to.
        assign(outM, s.target, join(varOf(inM, s.object), contents(node, s.object), p));
        return;

      case 'getIndex':
        assign(outM, s.target,
          join(varOf(inM, s.object), atomOf(inM, s.index), contents(node, s.object), p));
        return;

      case 'setField': {
        // ALWAYS weak: a site key is one name per EXECUTION of its node, so in a loop it is
        // a summary of them all and nothing may be killed.
        const t = join(varOf(inM, s.object), atomOf(inM, s.value), p);
        for (const site of pointsAt(node, s.object)) addSite(site, t);
        return;
      }

      case 'call':
        if (s.program) return;            // a copy's nodes carry the transfers
        libraryCall(node, s, inM, outM, p);
        return;

      case 'act': case 'if': case 'while':
        return;    // Γ unchanged: a guard acts through pc, not through this row

      case 'return':
        return;    // unreachable: a `return` node was taken by its kind, above
    }
  };

  /** The binding nodes of a program-function copy. */
  const binding = (
    node: CfgNode, inM: Map<string, Set<string>>, outM: Map<string, Set<string>>,
    p: ReadonlySet<string>,
  ): void => {
    if (node.kind === 'entry') {
      // Γ_out(e_f@n)(pᵢ) := Γ_in(e_f@n)⟦aᵢ⟧ ⊔ pc   — PAIRWISE, m parameters from m arguments.
      // The program's own entry defines nothing, so this is a no-op there.
      node.defined.forEach((param, i) => {
        assign(outM, param, join(atomOf(inM, node.atoms[i]), p));
      });
      return;
    }

    if (node.kind === 'return') {
      // ONE ret_f@n per copy, bound at EACH return; the exit joins what the paths brought.
      const ret = node.defined[0];
      if (ret === undefined) return;      // a top-level `return` assigns nothing
      const a = node.atoms[0];
      if (a === undefined) weaken(outM, ret, p);                   // bare: ⊔= pc
      else assign(outM, ret, join(atomOf(inM, a), p));             // return a
      return;
    }

    if (node.kind === 'exit') {
      const x = node.defined[0];
      if (x === undefined) return;        // the program's own exit
      // OPEN (Q20): the ONLY row in this table without ⊔ pc. Implemented AS WRITTEN; the
      // proposed repair (⊔ pc(x_f@n)) is deliberately NOT applied here.
      assign(outM, x, atomOf(inM, node.atoms[0]));
      return;
    }
    // join: Γ unchanged
  };

  // ---- the library call, by its catalog row ----

  const libraryCall = (
    node: CfgNode, s: Stmt & { s: 'call' },
    inM: Map<string, Set<string>>, outM: Map<string, Set<string>>, p: ReadonlySet<string>,
  ): void => {
    const arg = (i: number): ReadonlySet<string> => atomOf(inM, s.args[i - 1]);
    const every = (): Set<string> => join(...s.args.map((a) => atomOf(inM, a)));

    const evaluate = (e: TermExpr): Set<string> => {
      if ('arg' in e) return new Set(arg(e.arg));
      if ('tap' in e) return new Set([TAP]);
      if ('join' in e) return join(...e.join.map(evaluate));
      return every();                     // default: the join of ALL the arguments
    };

    const row = lib(s.callee, s.args.length);

    if (row === undefined || row.origin.label === null) {
      report(`${s.callee}/${s.args.length}`, s.pos,
        row === undefined ? 'no entry' : 'origin.label not populated');
      conservative(node, s, outM, every(), p);
      return;
    }

    const t = join(evaluate(row.origin.label), p);
    assign(outM, s.target, t);
    if (pt.sites.has(siteOf(node.id))) addSite(siteOf(node.id), t);   // the result is an object

    // origin.writes = i ↦ e: the call put e's data INTO the object at position i.
    for (const [i, e] of Object.entries(row.origin.writes)) {
      const value = join(evaluate(e), p);
      for (const site of pointsAt(node, s.args[Number(i) - 1])) addSite(site, value);
    }
  };

  /**
   * No usable row. Sound for ANY row it may turn out to be: the result may carry any
   * argument's data, it may be a fresh object holding it, and the call may have written it
   * into anything the arguments reach.
   *
   * ⊔ {TAP} as well, and NOT as a guess: a library function cannot invent a SERVICE's
   * data — only an argument can bring that in — but it can invent the PLATFORM's, which is
   * what a draw and a clock do. Without it, an unpopulated zero-argument row (Math.random/0)
   * would claim the result carries nobody's data, which is the one direction that is unsound.
   */
  const conservative = (
    node: CfgNode, s: Stmt & { s: 'call' }, outM: Map<string, Set<string>>,
    args: Set<string>, p: ReadonlySet<string>,
  ): void => {
    const t = join(args, new Set([TAP]), p);
    assign(outM, s.target, t);
    addSite(siteOf(node.id), t);
    const from = new Set<Site>();
    for (const a of s.args) for (const site of pointsAt(node, a)) from.add(site);
    for (const site of reach(from)) addSite(site, t);
  };

  // ---- BLOCK 1: Γ, Γ_site and pc, one chaotic iteration ----

  let rounds = 0;
  do {
    changed = false;
    for (const node of cfg.nodes) {
      const inM = gammaIn.get(node.id)!;
      for (const m of cfg.pred.get(node.id) ?? [])          // Γ_in(n) = ⊔ Γ_out(m)
        for (const [x, t] of gammaOut.get(m)!) weaken(inM, x, t);
      refreshPc(node);
      transfer(node, inM, gammaOut.get(node.id)!);
    }
    rounds++;
  } while (changed && rounds < 10_000);

  // ---- STORED: term(n) ----

  const term = new Map<NodeId, Set<string>>();
  for (const node of cfg.nodes) term.set(node.id, termOf(node));

  function termOf(node: CfgNode): Set<string> {
    const inM = gammaIn.get(node.id)!;
    const outM = gammaOut.get(node.id)!;
    const p = pc.get(node.id)!;
    const s = node.stmt;

    // synthetic (a copy's entry, exit and join, and the program's own): nothing to place.
    if (s === null) return new Set();
    if (node.kind === 'return') return new Set();
    // n: x = call f(ā) — the call node of a program function.
    if (node.transfer === 'identity') return new Set();

    switch (s.s) {
      case 'if': case 'while':
        return join(atomOf(inM, s.guard), p);
      case 'setField':
        return join(varOf(inM, s.object), atomOf(inM, s.value), p);
      case 'act':
        // {TAP}, NOT the join of its arguments. An act is performed by the platform, full
        // stop, so its term says where it runs rather than whose data reached it. Network's
        // `legal` then agrees with the pin an act already has, instead of claiming an act
        // that reads one service's data may run at that service.
        return new Set([TAP]);
      default: {
        // Every remaining row of the table is `n: x = …`, and its term is Γ_out(n)(x). The
        // target is taken from the STATEMENT, which is what the table is keyed by.
        const x = assigned(s);
        return x === undefined ? new Set() : new Set(varOf(outM, x));
      }
    }
  }

  return { gammaIn, gammaOut, gammaSite, pc, term, unresolved };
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

const show = (t: Iterable<string> | undefined): string =>
  `{ ${[...(t ?? [])].sort().join(', ')} }`;

/** Do two terms hold the same atoms? */
const same = (a: TermSet | undefined, b: TermSet | undefined): boolean => {
  const x = a ?? new Set<string>();
  const y = b ?? new Set<string>();
  return x.size === y.size && [...x].every((p) => y.has(p));
};

export function printOrigins(cfg: Cfg, r: Origins): string {
  const lines: string[] = ['term(n), and pc(n) where it is not empty'];
  for (const n of cfg.nodes) {
    const p = r.pc.get(n.id);
    const under = p !== undefined && p.size > 0 ? `   pc = ${show(p)}` : '';
    const x = n.stmt === null ? n.defined[0] : assigned(n.stmt);
    const names = x === undefined ? '' : `${x} := `;
    lines.push(`  ${String(n.id).padStart(3)}  ${n.kind.padEnd(9)} ${names}${show(r.term.get(n.id))}${under}`);
  }

  // Γ IS PER POINT. The exit table below is one point among many — and at a merge it is the
  // JOIN of the branches, which is why two definitions of the same variable look like one
  // there. This section shows each point: what the node CHANGES, and, at a node with
  // several predecessors, which variables arrive carrying DIFFERENT terms and are joined.
  lines.push('Γ per point — what each node changes, and where branches merge');
  for (const n of cfg.nodes) {
    const inM = r.gammaIn.get(n.id);
    const outM = r.gammaOut.get(n.id);
    const head = `  ${String(n.id).padStart(3)}  ${n.kind.padEnd(9)}`;

    const changed = [...(outM?.keys() ?? [])].sort()
      .filter((x) => !same(inM?.get(x), outM?.get(x)))
      .map((x) => `${x} := ${show(outM?.get(x))}`);

    const preds = cfg.pred.get(n.id) ?? [];
    const merged: string[] = [];
    if (preds.length > 1) {
      for (const x of [...(inM?.keys() ?? [])].sort()) {
        const seen = preds.map((m) => r.gammaOut.get(m)?.get(x));
        if (seen.every((t) => same(t, seen[0]))) continue;     // the branches agree
        merged.push(`${x} ⊔= ${show(inM?.get(x))}  from `
          + preds.map((m, i) => `n${m} ${show(seen[i])}`).join(' , '));
      }
    }

    if (changed.length === 0 && merged.length === 0) continue;
    for (const line of [...changed, ...merged]) lines.push(`${head} ${line}`);
  }

  lines.push('Γ at the program exit (the join of every path that reaches it)');
  const exit = r.gammaIn.get(cfg.exit);
  const vars = [...(exit?.keys() ?? [])].sort();
  for (const x of vars) lines.push(`  ${x} -> ${show(exit?.get(x))}`);
  if (vars.length === 0) lines.push('  (no variable carries anybody’s data)');
  lines.push('Γ(s) — the contents of each site');
  for (const s of [...r.gammaSite.keys()].sort())
    lines.push(`  Γ(${s}) = ${show(r.gammaSite.get(s))}`);
  if (r.unresolved.length > 0) {
    lines.push('no usable catalog row (handled conservatively)');
    for (const u of r.unresolved) lines.push(`  ${u.what}  — ${u.why}`);
  }
  return lines.join('\n');
}
