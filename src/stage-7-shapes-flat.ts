// Step 7 — Shapes, FLAT-COST VARIANT.
//
// A drop-in replacement for stage-7-shapes.ts with ONE difference: a container costs a
// CONSTANT, independent of what it holds. `{}`, `{f: 1}` and `{f: "s", g: "t", k: "u"}`
// all cost the same, and so does every array whatever its element.
//
// Everything else is unchanged — the Shape type still records the fields, so `get y.f`
// still resolves to the declared shape of f and a string attribute still reads as a string.
// Only the PRICE collapses. This isolates one question: does counting the contents of a
// container buy a better split, or would a flat container price do as well?
//
// Input:  the CFG (Step 1), pt (Step 3), and the catalog's shape parts.
// Output: Sh_in / Sh_out : Node → Var → Shape, and Sh(s) per site.
//
// THIS IS NOT TYPE INFERENCE, and the difference is the merge. A type system joins two
// branches to what is true of BOTH, so `number ⊔ string` is "neither" — opaque. Here a shape
// is a PRICE: at a merge the value is one of the two, never both, so the price of the merge
// is the WORSE of the two prices. `number ⊔ string = string`, `string ⊔ array = array`.
//
// The domain is therefore a TOTAL ORDER, induced by ONE number, `size`, which is also what
// Network charges. The join is a maximum, not a unification.
//
// ONE CONSEQUENCE WORTH KNOWING. With every object at the same price, two different object
// shapes always TIE, so their join is settled by the canonical tie-break rather than by
// weight. The surviving shape is then the lexicographically smaller one, which is arbitrary
// with respect to which FIELDS it carries; a later `get` of a field the survivor does not
// declare yields `opaque`. In the full version the heavier object survives, which tends to
// carry more fields. Where this bites is the join over the sites a reference may lead to,
// which field-insensitive points-to makes wide.

import { lib as catalogLib, src as catalogSrc } from './catalog.js';
import type {
  Atom, Attribute, Catalog, CatalogGap, Cfg, CfgNode, NodeId, PointsTo, Position,
  Shape, ShapeExpr, ShapeMap, Shapes, Site, Stmt,
} from './types.js';

// Step 7's types live in types.ts, the shared module; re-exported here.
export type { Shape, ShapeMap, Shapes };

/**
 * The assumed length of an array. The real length is never known — a query returns up to 50
 * rows by default — so the size assumes one rather than pretending to know. THE ONE TUNABLE
 * NUMBER in this file: it changes nothing between two arrays (their order is their elements'
 * order whatever N is) and nothing between an array and a scalar; it decides only how an
 * array compares with an OBJECT.
 */
export const N = 10;

/**
 * The price of a container, whatever it holds. These two replace the recursive sums of the
 * full version and are the only numbers this variant changes.
 *
 * The invariant that must hold is the same one as there: both are > 4, so every container
 * outweighs every scalar. ARRAY_SIZE > OBJECT_SIZE keeps the intuition that an array is a
 * container of many, and keeps the two from tying, which would leave their order to the
 * canonical tie-break and therefore to the ASCII codes of `[` and `{`.
 *
 * `N` above is unused in this variant — an array no longer prices its element — and is kept
 * only so that this module exports the same names as the one it replaces.
 */
export const OBJECT_SIZE = 8;
export const ARRAY_SIZE = 16;

export const ABSENT: Shape = { s: 'absent' };
export const OPAQUE: Shape = { s: 'opaque' };

/**
 * |S| — the order AND the price, one number.
 *
 * The base constants are tunable; ONE invariant is not: a container outweighs every scalar.
 * That is what gives `string ⊔ array = array`. Unlike the full version, objects and arrays
 * are NOT compared by contents: every object is one point of the domain and so is every
 * array.
 */
export function size(shape: Shape): number {
  switch (shape.s) {
    case 'absent':  return 0;
    case 'boolean': case 'null': return 1;
    case 'number':  return 2;
    case 'string':  return 4;
    case 'object':  return OBJECT_SIZE;
    case 'array':   return ARRAY_SIZE;
    case 'opaque':  return Infinity;
  }
}

/** What Network charges for a transfer unit whose value has this shape. */
export const w = size;

/** The canonical form: fields in name order, so equal shapes have equal strings. */
export function canonical(shape: Shape): string {
  switch (shape.s) {
    case 'object':
      return `{${shape.fields.map((f) => `${f.name}:${canonical(f.shape)}`).join(',')}}`;
    case 'array': return `[${canonical(shape.element)}]`;
    default: return shape.s;
  }
}

/**
 * A ⊔ B — the WORSE of the two.
 *
 * On a tie the canonical form decides, because the join must return ONE definite shape for
 * the same pair of inputs: two shapes of equal size that could replace each other would let
 * the fixpoint oscillate and never terminate. The choice is arbitrary; its determinism is not.
 */
export function join(a: Shape, b: Shape): Shape {
  const sa = size(a);
  const sb = size(b);
  if (sa > sb) return a;
  if (sb > sa) return b;
  return canonical(a) <= canonical(b) ? a : b;
}

const joinAll = (xs: readonly Shape[]): Shape => xs.reduce(join, ABSENT);

/** An object shape, with its fields put in canonical order. */
const object = (fields: readonly { name: string; shape: Shape }[]): Shape => ({
  s: 'object',
  fields: [...fields].sort((x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0)),
});

const fieldOf = (shape: Shape, name: string): Shape =>
  shape.s === 'object' ? shape.fields.find((f) => f.name === name)?.shape ?? OPAQUE : OPAQUE;

const elementOf = (shape: Shape): Shape => (shape.s === 'array' ? shape.element : OPAQUE);

const equal = (a: Shape, b: Shape): boolean => size(a) === size(b) && canonical(a) === canonical(b);

// ---------- the catalog's declared shapes ----------

/**
 * A source's declared shape, built from src(P).attributes. An `array` attribute's children
 * are the attributes of ONE ELEMENT, not of the array, so the element is the object they
 * describe. No children means an object with no fields — NOT opaque, which is ⊤ and would
 * price the payload at infinity.
 */
const shapeOfAttributes = (attrs: readonly Attribute[]): Shape =>
  object(attrs.map((a) => ({ name: a.name, shape: shapeOfAttribute(a) })));

/**
 * An attribute's declared shape. A kind outside the six is a catalog error: it is priced at
 * ⊤ rather than left undefined, so a bad entry shows up as "this cannot cross" instead of
 * crashing the analysis — and `validateCatalogs` reports it as rule S3.
 */
function shapeOfAttribute(a: Attribute): Shape {
  switch (a.kind) {
    case 'object': return shapeOfAttributes(a.children);
    case 'array':  return { s: 'array', element: shapeOfAttributes(a.children) };
    case 'string': return { s: 'string' };
    case 'number': return { s: 'number' };
    case 'boolean': return { s: 'boolean' };
    case 'null':   return { s: 'null' };
    default:       return OPAQUE;
  }
}

export function shapes(cfg: Cfg, pt: PointsTo, catalog: Catalog = {}): Shapes {
  const lib = catalog.lib ?? catalogLib;
  const src = catalog.src ?? catalogSrc;

  const shIn = new Map<NodeId, Map<string, Shape>>();
  const shOut = new Map<NodeId, Map<string, Shape>>();
  for (const n of cfg.nodes) { shIn.set(n.id, new Map()); shOut.set(n.id, new Map()); }

  // TOTAL over Step 3's sites: a site nothing has written is `absent`, not missing.
  const shSite = new Map<Site, Shape>();
  for (const s of pt.sites) shSite.set(s, ABSENT);

  const unresolved: CatalogGap[] = [];
  const reported = new Set<string>();
  const report = (what: string, pos: Stmt['pos'] | null, why: string): void => {
    if (reported.has(what)) return;
    reported.add(what);
    unresolved.push({ what, pos, why });
  };

  let changed = false;

  const shapeOfVar = (m: Map<string, Shape>, x: string): Shape => m.get(x) ?? ABSENT;
  const shapeOfAtom = (m: Map<string, Shape>, a: Atom | undefined): Shape => {
    if (a === undefined) return ABSENT;
    if (a.atom === 'var') return shapeOfVar(m, a.name);
    switch (a.value.lit) {
      case 'number':  return { s: 'number' };
      case 'string':  return { s: 'string' };
      case 'boolean': return { s: 'boolean' };
      case 'null': case 'undefined': return { s: 'null' };
    }
  };

  /** Sh(x) := t. A variable is assigned, not merged, by its own definition. */
  const assign = (m: Map<string, Shape>, x: string, t: Shape): void => {
    const was = m.get(x);
    if (was !== undefined && equal(was, t)) return;
    m.set(x, t);
    changed = true;
  };
  /** Sh(x) ⊔= t */
  const widen = (m: Map<string, Shape>, x: string, t: Shape): void => {
    const next = join(shapeOfVar(m, x), t);
    assign(m, x, next);
  };
  /** Sh(s) ⊔= t — never decreases, so the fixpoint only climbs. */
  const widenSite = (s: Site, t: Shape): void => {
    const was = shSite.get(s) ?? ABSENT;
    const next = join(was, t);
    if (equal(was, next)) return;
    shSite.set(s, next);
    changed = true;
  };

  const siteOf = (n: NodeId): Site => `n${n}_s`;
  const pointsAt = (node: CfgNode, name: string | undefined): ReadonlySet<Site> =>
    name === undefined ? new Set() : pt.ptIn.get(node.id)?.get(name) ?? new Set();
  /** ⊔ { Sh(s) : s ∈ pt_in(n)(y) } — the sites y may lead to, worst one wins. */
  const through = (node: CfgNode, y: string): Shape =>
    joinAll([...pointsAt(node, y)].map((s) => shSite.get(s) ?? ABSENT));

  // ---- the declared shapes of a source's nested sites ----

  const descend = (root: Site, attrs: readonly Attribute[]): void => {
    for (const a of attrs) {
      const child: Site = `${root}_${a.name}`;
      if (a.kind === 'object') {
        widenSite(child, shapeOfAttributes(a.children));
        descend(child, a.children);
      } else if (a.kind === 'array') {
        const element = shapeOfAttributes(a.children);
        widenSite(child, { s: 'array', element });
        const slot: Site = `${child}_·`;
        widenSite(slot, element);
        descend(slot, a.children);
      }
      // a scalar attribute allocates nothing
    }
  };

  // ---- a library row's declared result ----

  const evaluate = (e: ShapeExpr, arg: (i: Position) => Shape): Shape => {
    if ('kind' in e) {
      if (e.kind === 'object') return object(e.fields.map((f) => ({ name: f.name, shape: evaluate(f.shape, arg) })));
      if (e.kind === 'array') return { s: 'array', element: evaluate(e.element, arg) };
      return { s: e.kind };
    }
    if ('shapeOf' in e) return arg(e.shapeOf);
    if ('elementShapeOf' in e) return elementOf(arg(e.elementShapeOf));
    return joinAll(e.maxOf.map(arg));           // the WORSE of those positions
  };

  // ---- the node transfer ----

  const transfer = (node: CfgNode, inM: Map<string, Shape>, outM: Map<string, Shape>): void => {
    for (const [x, t] of inM) assign(outM, x, t);          // the frame

    if (node.kind === 'entry' || node.kind === 'exit' || node.kind === 'return'
        || node.kind === 'join') {
      binding(node, inM, outM);
      return;
    }
    if (node.transfer === 'identity') return;              // the program-call node

    const s = node.stmt;
    if (s === null) return;
    const site = siteOf(node.id);

    switch (s.s) {
      case 'source': {
        const entry = src(s.party);
        if (entry === undefined) {
          report(`src(${s.party})`, s.pos, 'no entry in src.json');
          assign(outM, s.target, OPAQUE);
          return;
        }
        const shape = shapeOfAttributes(entry.attributes);
        assign(outM, s.target, shape);
        widenSite(site, shape);
        descend(site, entry.attributes);
        return;
      }

      case 'copy':
        assign(outM, s.target, shapeOfAtom(inM, s.value));
        return;

      case 'unary':
        // `!` is a boolean, `-`/`+`/`~` a number: either way the operator's own kind.
        assign(outM, s.target, s.operator === '!' ? { s: 'boolean' } : { s: 'number' });
        return;

      case 'binary': {
        const left = shapeOfAtom(inM, s.left);
        const right = shapeOfAtom(inM, s.right);
        assign(outM, s.target, binaryShape(s.operator, left, right));
        return;
      }

      case 'object': {
        const shape = object(s.fields.map((f) => ({ name: f.name, shape: shapeOfAtom(inM, f.value) })));
        assign(outM, s.target, shape);
        widenSite(site, shape);
        return;
      }

      case 'array': {
        const shape: Shape = { s: 'array', element: joinAll(s.elements.map((e) => shapeOfAtom(inM, e))) };
        assign(outM, s.target, shape);
        widenSite(site, shape);
        return;
      }

      case 'getField':
        assign(outM, s.target, fieldOf(through(node, s.object), s.field));
        return;

      case 'getIndex':
        assign(outM, s.target, elementOf(through(node, s.object)));
        return;

      case 'setField': {
        // An UPDATE, not a merge: after the write the object really does hold that field, so
        // the other fields stay. Collapsing this into the max-join would drop the written
        // field whenever the object was already heavier than a one-field record.
        const written = shapeOfAtom(inM, s.value);
        for (const target of pointsAt(node, s.object)) {
          const was = shSite.get(target) ?? ABSENT;
          const next = was.s === 'object'
            ? object(withField(was.fields, s.field, written))
            : object([{ name: s.field, shape: written }]);
          widenSite(target, next);
        }
        return;
      }

      case 'call':
        if (s.program) return;                   // a copy's nodes carry the transfers
        libraryCall(node, s, inM, outM);
        return;

      case 'act': case 'if': case 'while': case 'return':
        return;                                  // define nothing
    }
  };

  const withField = (
    fields: readonly { name: string; shape: Shape }[], name: string, shape: Shape,
  ): { name: string; shape: Shape }[] => {
    const out = fields.map((f) => (f.name === name ? { name, shape: join(f.shape, shape) } : f));
    if (!fields.some((f) => f.name === name)) out.push({ name, shape });
    return out;
  };

  const binaryShape = (operator: string, left: Shape, right: Shape): Shape => {
    if (operator === '+') return join(left, right);   // [AGREED] addition or concatenation
    if (['-', '*', '/', '%', '**', '&', '|', '^', '<<', '>>', '>>>'].includes(operator))
      return { s: 'number' };
    return { s: 'boolean' };                          // every comparison and logical operator
  };

  const binding = (node: CfgNode, inM: Map<string, Shape>, outM: Map<string, Shape>): void => {
    if (node.kind === 'entry') {
      node.defined.forEach((p, i) => { assign(outM, p, shapeOfAtom(inM, node.atoms[i])); });
      return;
    }
    if (node.kind === 'return') {
      const ret = node.defined[0];
      if (ret === undefined) return;
      widen(outM, ret, shapeOfAtom(inM, node.atoms[0]));   // ⊔= over every return
      return;
    }
    if (node.kind === 'exit') {
      const x = node.defined[0];
      if (x === undefined) return;
      assign(outM, x, shapeOfAtom(inM, node.atoms[0]));
      return;
    }
    // join: unchanged
  };

  const libraryCall = (
    node: CfgNode, s: Stmt & { s: 'call' },
    inM: Map<string, Shape>, outM: Map<string, Shape>,
  ): void => {
    const arg = (i: Position): Shape => shapeOfAtom(inM, s.args[i - 1]);
    const row = lib(s.callee, s.args.length);

    if (row === undefined || row.shape.result === null) {
      report(`${s.callee}/${s.args.length}`, s.pos,
        row === undefined ? 'no entry' : 'shape.result not populated');
      // ⊤: the shape must be an UPPER BOUND on what could be sent, and nothing is known.
      assign(outM, s.target, OPAQUE);
      return;
    }

    assign(outM, s.target, evaluate(row.shape.result, arg));
    if (pt.sites.has(siteOf(node.id))) widenSite(siteOf(node.id), shapeOfVar(outM, s.target));

    // shape.written: what the call puts INTO the object at a position. For an array that is
    // an element, so it joins the element shape; otherwise it joins the site's own shape.
    for (const [i, e] of Object.entries(row.shape.written)) {
      const value = evaluate(e, arg);
      for (const target of pointsAt(node, atomName(s.args[Number(i) - 1]))) {
        const was = shSite.get(target) ?? ABSENT;
        widenSite(target, was.s === 'array'
          ? { s: 'array', element: join(was.element, value) }
          : value);
      }
    }
  };

  // ---- the fixpoint ----

  let rounds = 0;
  do {
    changed = false;
    for (const node of cfg.nodes) {
      const inM = shIn.get(node.id)!;
      for (const m of cfg.pred.get(node.id) ?? [])          // Sh_in(n) = ⊔ Sh_out(m)
        for (const [x, t] of shOut.get(m)!) widen(inM, x, t);
      transfer(node, inM, shOut.get(node.id)!);
    }
    rounds++;
  } while (changed && rounds < 10_000);

  return { shIn, shOut, shSite, unresolved };
}

const atomName = (a: Atom | undefined): string | undefined =>
  a !== undefined && a.atom === 'var' ? a.name : undefined;

// ---------- printing ----------

export const show = (s: Shape | undefined): string =>
  s === undefined ? '?' : `${canonical(s)}  (${size(s) === Infinity ? '∞' : size(s)})`;

export function printShapes(cfg: Cfg, r: Shapes): string {
  const lines = ['Sh at each definition — the shape, and the price w(S)'];
  for (const n of cfg.nodes) {
    const outM = r.shOut.get(n.id);
    const inM = r.shIn.get(n.id);
    const changedHere = [...(outM?.keys() ?? [])].sort()
      .filter((x) => canonical(outM!.get(x)!) !== canonical(inM?.get(x) ?? ABSENT)
        || size(outM!.get(x)!) !== size(inM?.get(x) ?? ABSENT));
    for (const x of changedHere)
      lines.push(`  ${String(n.id).padStart(3)}  ${n.kind.padEnd(9)} ${x} : ${show(outM?.get(x))}`);
  }
  lines.push('Sh(s) — the shape of each site');
  for (const s of [...r.shSite.keys()].sort()) lines.push(`  ${s} : ${show(r.shSite.get(s))}`);
  if (r.unresolved.length > 0) {
    lines.push('no usable catalog row (the shape falls to opaque = ⊤ = ∞)');
    for (const u of r.unresolved) lines.push(`  ${u.what}  — ${u.why}`);
  }
  return lines.join('\n');
}
