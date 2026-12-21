// Network.
//
// Input:  the PDG (Step 6), the shapes (Step 7), the origins (Step 4) and `demanded`
//         (Step 8), plus src(P).term to tell the platform's source from a service's.
// Output: a flow network whose minimum s–t cut is the split.
//
// The readout: a node on the `s` side is computed at the SERVICE, a node on the `t` side at
// the PLATFORM. `s`, `t` and the `n_out` vertices are synthetic — they encode the problem
// and stand for nothing in the program, so Print never emits them.
//
// This is the SIMPLE version of the construction, and it assumes:
//   * no duplication — the program is split as it stands;
//   * no initializer, so the only direction a value can travel is SERVICE → PLATFORM;
//   * an `if` or a `while` is an indivisible region: the header and everything it governs
//     end up at one party;
//   * no statement that touches the heap (`set`, a library call that writes through an
//     argument) and no user-defined function — Step 6 (new) refuses those programs.

import { src as catalogSrc } from './catalog.js';
// FLAT COST MODEL: wired to stage-7-shapes-flat.ts, where a container costs a constant.
// To restore the structural model, import from './stage-7-shapes.js' instead.
import { size } from './stage-7-shapes-flat.js';
import type {
  Atom, Catalog, Cfg, CfgNode, Demand, NetEdge, NetVertex, Network, NodeId, Origins, Pdg,
  Shape, Shapes, Stmt,
} from './types.js';

export type { NetEdge, NetVertex, Network };

export const SOURCE: NetVertex = 's';
export const SINK: NetVertex = 't';

/** An edge that cannot be cut: a constraint, not a price. */
export const INF = Infinity;

const TAP = 'TAP';

const vertexOf = (n: NodeId): NetVertex => `n${n}`;
const fanOutOf = (n: NodeId): NetVertex => `n${n}_out`;

export function network(
  cfg: Cfg, pdg: Pdg, sh: Shapes, origins: Origins, demand: Demand, catalog: Catalog = {},
): Network {
  const src = catalog.src ?? catalogSrc;

  // ---- the vertices ----
  //
  // One per DEMANDED node that carries a statement. The program's own entry and exit carry
  // none: they compute nothing and are never printed, so a vertex for them would only be a
  // node the cut has to decide about.
  const inNetwork = new Set<NodeId>();
  const vertices = new Set<NetVertex>([SOURCE, SINK]);
  const nodeOf = new Map<NetVertex, NodeId>();
  for (const n of [...demand.demanded].sort((a, b) => a - b)) {
    if (cfg.nodes[n]?.stmt == null) continue;
    inNetwork.add(n);
    vertices.add(vertexOf(n));
    nodeOf.set(vertexOf(n), n);
  }

  const edges: NetEdge[] = [];
  const drawn = new Set<string>();
  const draw = (
    from: NetVertex, to: NetVertex, capacity: number, why: string, shape: Shape | null = null,
  ): void => {
    const key = `${from}|${to}|${capacity}`;
    if (drawn.has(key)) return;
    drawn.add(key);
    vertices.add(from);
    vertices.add(to);
    edges.push({ from, to, capacity, shape, why });
  };

  // ---- what the PDG says ----

  const valueOut = new Map<NodeId, NodeId[]>();
  const governsOut = new Map<NodeId, NodeId[]>();
  for (const e of pdg.edges) {
    if (!inNetwork.has(e.from) || !inNetwork.has(e.to)) continue;
    const m = e.kind === 'value' ? valueOut : governsOut;
    let to = m.get(e.from);
    if (to === undefined) { to = []; m.set(e.from, to); }
    if (!to.includes(e.to)) to.push(e.to);
  }
  const readers = (n: NodeId): NodeId[] => [...(valueOut.get(n) ?? [])].sort((a, b) => a - b);
  const control = (n: NodeId): NodeId[] => [...(governsOut.get(n) ?? [])].sort((a, b) => a - b);

  // ---- what a node's value costs to send ----
  //
  // w(n) = Sh_out(n)(x) for `n: x = …`. An OPAQUE shape prices at ∞, which makes the edge
  // uncuttable: a value nothing is known about may not cross.
  const priceOf = (n: NodeId): { capacity: number; shape: Shape | null } => {
    const s = cfg.nodes[n]?.stmt ?? null;
    const x = s === null ? undefined : assigned(s);
    if (x === undefined) return { capacity: INF, shape: null };
    const shape = sh.shOut.get(n)?.get(x) ?? { s: 'absent' as const };
    return { capacity: size(shape), shape };
  };

  // ---- legal(n) ----
  //
  // legal(n) = term(n) when |term(n)| ≤ 1, and {TAP} otherwise: a value two parties' data
  // went into may only be computed where both are allowed to be seen, which is the platform.
  const legal = new Map<NodeId, ReadonlySet<string>>();
  for (const n of inNetwork) {
    const term = origins.term.get(n) ?? new Set<string>();
    legal.set(n, term.size <= 1 ? new Set(term) : new Set([TAP]));
  }
  const pinnedToPlatform = (n: NodeId): boolean => {
    const l = legal.get(n);
    return l !== undefined && l.size === 1 && l.has(TAP);
  };

  // ---- the rules ----

  for (const n of [...inNetwork].sort((a, b) => a - b)) {
    const node = cfg.nodes[n] as CfgNode;
    const s = node.stmt as Stmt;

    // A source is read where the payload is. The platform's own source (src(P).term = {TAP},
    // i.e. Meta) is not: it is the platform's, and the `legal` rule below pins it to t.
    if (s.s === 'source') {
      const entry = src(s.party);
      const platforms = entry !== undefined && entry.term.length === 1 && entry.term[0] === TAP;
      if (!platforms) draw(SOURCE, vertexOf(n), INF, `the payload is read at ${s.party}`);
    }

    // An act is performed by the platform.
    if (s.s === 'act') draw(vertexOf(n), SINK, INF, 'an act is performed at the platform');

    // An `if` or a `while` is INDIVISIBLE: tie it to everything it governs, both ways, so
    // the header and its whole body land on one side.
    if (s.s === 'if' || s.s === 'while') {
      for (const m of control(n)) {
        draw(vertexOf(n), vertexOf(m), INF, 'the region is indivisible');
        draw(vertexOf(m), vertexOf(n), INF, 'the region is indivisible');
      }
    } else {
      // The default case. A `source` takes it too — see the note below.
      const R = readers(n);
      if (R.length === 1) {
        const { capacity, shape } = priceOf(n);
        draw(vertexOf(n), vertexOf(R[0]!), capacity, 'send the value to its reader', shape);
      } else if (R.length > 1) {
        // One priced edge into a fan-out vertex, then ∞ out of it: the value is sent ONCE,
        // however many readers are on the other side.
        const { capacity, shape } = priceOf(n);
        const fan = fanOutOf(n);
        draw(vertexOf(n), fan, capacity, 'send the value, once, to all its readers', shape);
        for (const m of R) draw(fan, vertexOf(m), INF, 'a reader needs the value here');
      }
      // "if a reader is at the service, so is its producer" — the only direction a value may
      // travel is service → platform, so a reader at the service can only read what was
      // computed at the service.
      for (const m of R) draw(vertexOf(m), vertexOf(n), INF, 'a reader at the service drags its producer');
    }

    // DEVIATION FROM THE SPEC AS WRITTEN, reported rather than silently followed: the
    // specification's "default case" excludes `n: source P`, which would leave
    // `t = source Trakt ; x = get t.f` with no edge between the two. The reader could then
    // sit at the platform at no cost, although it needs the whole payload there — a free
    // crossing, and the cheapest cut would always take it. A source is therefore treated by
    // the default case as well; the `s → n` pin above is in ADDITION, not instead.

    if (pinnedToPlatform(n)) draw(vertexOf(n), SINK, INF, 'legal(n) = TAP');
  }

  return { vertices, edges, nodeOf, legal };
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

const atomText = (a: Atom): string =>
  a.atom === 'var' ? a.name
    : a.value.lit === 'string' ? JSON.stringify(a.value.value)
    : a.value.lit === 'null' || a.value.lit === 'undefined' ? a.value.lit
    : String(a.value.value);

export const vertexLabel = (cfg: Cfg, v: NetVertex): string => {
  const m = /^n(\d+)$/.exec(v);
  if (m === null) return v;
  const n = cfg.nodes[Number(m[1])];
  if (n === undefined) return v;
  const s = n.stmt;
  const what = s === null ? n.kind
    : s.s === 'source' ? `source ${s.party}`
    : s.s === 'act' ? `act ${s.party}.${s.action}`
    : s.s === 'call' ? `call ${s.callee}`
    : s.s === 'getField' ? `get .${s.field}`
    : s.s === 'if' || s.s === 'while' ? `${s.s} ${atomText(s.guard)}`
    : s.s;
  return `${m[1]} ${what}`;
};

export function printNetwork(cfg: Cfg, r: Network): string {
  const cap = (c: number): string => (c === INF ? '∞' : String(c));
  const lines = [`${r.vertices.size} vertices, ${r.edges.length} edges`];
  for (const e of r.edges)
    lines.push(`  ${e.from} -> ${e.to}   ${cap(e.capacity)}   ${e.why}`);
  lines.push('legal(n)');
  for (const [n, l] of [...r.legal].sort((a, b) => a[0] - b[0]))
    lines.push(`  ${String(n).padStart(3)}  ${vertexLabel(cfg, `n${n}`).padEnd(24)} { ${[...l].sort().join(', ')} }`);
  return lines.join('\n');
}
