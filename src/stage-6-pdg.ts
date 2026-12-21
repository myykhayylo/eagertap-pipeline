// Step 6 — PDG (new).
//
// Input:  the CFG (Step 1), CD (Step 2) and RD (Step 5).
//         NOT points-to, NOT origins, and NO catalog: `uses` names variables only.
// Output: the program dependence graph over the CFG's nodes, with typed edges.
//
// The program dependence graph of Ferrante, Ottenstein and Warren (1987): data edges from
// reaching definitions, control edges from control dependence, and nothing else. No SSA and
// no φ nodes — where a variable has several reaching definitions the reader depends on EACH
// of them, and how they are transferred is placement's business, not this step's.
//
// This implements "Step 6 — PDG (new)" of MyNotes2.md and nothing else. (new) is a
// RESTRICTED version of the section above it: it omits user-defined functions and the `set`
// node, so a program containing either is REFUSED here, naming the construct and its
// position the way 0.2 and 0.4.1 do. One consequence worth stating: because uses(n) holds
// VARIABLES only, no site is ever a key of an edge and this PDG has no heap dependences.

import type {
  Atom, Cfg, CfgNode, ControlDependence, NodeId, Pdg, PdgEdge, PdgResult,
  ReachingDefinitions, Refusal,
} from './types.js';

// Step 6's output types live in types.ts, the shared module; re-exported here.
export type { Pdg, PdgEdge, PdgResult };

export function pdg(
  cfg: Cfg, cd: ControlDependence, rd: ReachingDefinitions,
): PdgResult {
  // The synthetic nodes that only MERGE CONTROL. They carry no dependence, so they are not
  // nodes of the graph and no edge may name them.
  const merging = new Set<NodeId>();
  for (const n of cfg.nodes) {
    if (n.kind === 'join') merging.add(n.id);                 // an `if`'s join
    if (n.structure?.of === 'while') merging.add(n.structure.exit);
  }

  const refusals = refuse(cfg, merging);
  if (refusals.length > 0) return { ok: false, refusals };

  const nodes = new Set<NodeId>(
    cfg.nodes.map((n) => n.id).filter((id) => !merging.has(id)));

  const uses = new Map<NodeId, ReadonlySet<string>>();
  for (const n of cfg.nodes) if (nodes.has(n.id)) uses.set(n.id, usesOf(n));

  // value   u → v   iff  ∃k. u ∈ RD_in(v)(k)  and  k ∈ uses(v)
  const value = new Set<string>();
  for (const v of nodes)
    for (const key of uses.get(v) ?? [])
      for (const u of rd.rdIn.get(v)?.get(key) ?? [])
        if (nodes.has(u)) value.add(`${u} ${v}`);

  // governs  m → n  iff  m ∈ CD(n), m an `if` or a `while`
  const governs = new Set<string>();
  for (const n of nodes)
    for (const m of cd.cd.get(n) ?? []) {
      const kind = cfg.nodes[m]?.kind;
      if ((kind === 'if' || kind === 'while') && nodes.has(m)) governs.add(`${m} ${n}`);
    }

  const edges: PdgEdge[] = [];
  const pair = (s: string): [NodeId, NodeId] => {
    const [a, b] = s.split(' ');
    return [Number(a), Number(b)];
  };
  for (const s of [...value].sort()) {
    const [from, to] = pair(s);
    edges.push({ from, to, kind: 'value' });
  }
  for (const s of [...governs].sort()) {
    const [from, to] = pair(s);
    edges.push({ from, to, kind: 'governs' });
  }
  edges.sort((a, b) => a.kind.localeCompare(b.kind) || a.to - b.to || a.from - b.from);

  return { ok: true, pdg: { nodes, edges, uses } };
}

// ---------- the restricted language ----------

/**
 * (new) omits user-defined functions and the `set` node, and its `uses` table has no row for
 * either. A program that contains one is refused rather than given a default row: inventing
 * the row is exactly the guess the specification does not authorise.
 */
function refuse(cfg: Cfg, merging: ReadonlySet<NodeId>): Refusal[] {
  const out: Refusal[] = [];
  const at = (n: CfgNode, construct: string, detail: string): void => {
    out.push({
      construct, detail,
      line: n.pos?.line ?? 0, column: n.pos?.column ?? 0,
    });
  };

  for (const n of cfg.nodes) {
    if (n.stmt?.s === 'setField') {
      at(n, 'set', 'Step 6 (new) omits the set node');
      continue;
    }
    if (n.stmt?.s === 'call' && n.stmt.program) {
      at(n, 'call of a user-defined function',
        `Step 6 (new) omits user-defined functions — ${n.stmt.callee}`);
      continue;
    }
    if (n.kind === 'return') {
      at(n, 'return', 'a return belongs to a function body, which Step 6 (new) omits');
      continue;
    }
    // A copy's binding nodes: an `entry` that is not the program's, and an `exit` that is
    // neither the program's nor a `while`'s.
    if (n.kind === 'entry' && n.id !== cfg.entry)
      at(n, "a function copy's entry", `node ${n.id} binds ${n.defined.join(', ')}`);
    else if (n.kind === 'exit' && n.id !== cfg.exit && !merging.has(n.id))
      at(n, "a function copy's exit", `node ${n.id} binds ${n.defined.join(', ')}`);
  }
  return out;
}

// ---------- uses ----------

/** vars(a) := {x} if a = x, ∅ if a is a literal. */
const vars = (atoms: readonly (Atom | undefined)[]): Set<string> => {
  const out = new Set<string>();
  for (const a of atoms) if (a !== undefined && a.atom === 'var') out.add(a.name);
  return out;
};

/**
 * uses(n) — ONE ROW PER FORM, total and disjoint over the forms (new) admits.
 *
 * `k ∈ uses(n)` iff n's transfer READS RD_in(n)(k) — iff the value n produces depends on
 * which node last wrote k. Every row here is a set of VARIABLES: (new) has no `set`, so no
 * site is ever read through RD and the PDG carries no heap dependence.
 */
function usesOf(n: CfgNode): ReadonlySet<string> {
  const s = n.stmt;
  if (s === null) return new Set();          // join, entry_P, exit_P
  switch (s.s) {
    case 'copy':     return vars([s.value]);
    case 'unary':    return vars([s.operand]);
    case 'binary':   return vars([s.left, s.right]);
    case 'object':   return vars(s.fields.map((f) => f.value));
    case 'array':    return vars(s.elements);
    case 'source':   return new Set();
    case 'getField': return new Set([s.object]);
    case 'getIndex': return new Set([s.object, ...vars([s.index])]);
    case 'act':      return vars(s.args);
    case 'call':     return vars(s.args);    // a LIBRARY call; a program one was refused
    case 'if': case 'while': return vars([s.guard]);
    case 'setField': case 'return': return new Set();   // refused above; never reached
  }
}

// ---------- printing ----------

export function printPdg(cfg: Cfg, r: PdgResult): string {
  if (!r.ok)
    return ['Step 6 (new) refuses this program', ...r.refusals.map(
      (x) => `  ${x.line}:${x.column}  ${x.construct}${x.detail === undefined ? '' : `  — ${x.detail}`}`,
    )].join('\n');

  const g = r.pdg;
  const label = (id: NodeId): string => `${id} ${cfg.nodes[id]?.kind ?? '?'}`;
  const lines = [`${g.nodes.size} nodes, ${g.edges.length} edges`];
  lines.push('value edges (u -> v: v reads a definition u made)');
  for (const e of g.edges) if (e.kind === 'value') lines.push(`  ${label(e.from)}  ->  ${label(e.to)}`);
  lines.push('governs edges');
  for (const e of g.edges) if (e.kind === 'governs') lines.push(`  ${label(e.from)}  ->  ${label(e.to)}`);
  lines.push('uses(n)');
  for (const n of [...g.nodes].sort((a, b) => a - b)) {
    const u = [...(g.uses.get(n) ?? [])].sort();
    if (u.length > 0) lines.push(`  ${label(n)}  reads  { ${u.join(', ')} }`);
  }
  return lines.join('\n');
}
