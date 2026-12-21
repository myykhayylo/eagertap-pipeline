// Step 1 — CFG.
//
// Input:  the ANF program.  The spec's input is ANF_1, 0.5 Lower's output; 0.5 is skipped
//         for now, so this stage takes 0.4's AnfProgram directly. 0.5 only replaces a local
//         object by one variable per field (`object`/`getField`/`setField` become `copy`),
//         which changes no statement's nesting and introduces no new statement form, so the
//         graph this stage draws is the same either way.
// Output: CFG — one node set with one flow relation, where a node that corresponds to
//         syntactic nesting keeps the nodes of its body and its own synthetic nodes.
//
// Two things are known at drawing time and are stamped on the nodes rather than recomputed:
// `inloop`, and the body lists the printer walks.

import type {
  AnfFunction, AnfProgram, Atom, Cfg, CfgNode, NodeId, NodeKind, Pos, Stmt, Structure,
} from './types.js';

// The CFG types live in types.ts, the shared module; re-exported so importers of this
// stage keep working.
export type { Cfg, CfgNode, NodeId, NodeKind, Structure };

// ---------- the four attributes of an ordinary statement ----------

/** The variable a statement defines, or none. */
function definedBy(s: Stmt): readonly string[] {
  switch (s.s) {
    case 'source': case 'binary': case 'unary': case 'call': case 'copy':
    case 'object': case 'array': case 'getField': case 'getIndex':
      return [s.target];
    case 'setField': case 'act': case 'if': case 'while': case 'return':
      return [];
  }
}

/** The atoms a statement reads. A variable mentioned as an object is read too. */
function atomsOf(s: Stmt): readonly Atom[] {
  const ref = (name: string): Atom => ({ atom: 'var', name });
  switch (s.s) {
    case 'source':   return [];
    case 'binary':   return [s.left, s.right];
    case 'unary':    return [s.operand];
    case 'call':     return s.args;
    case 'copy':     return [s.value];
    case 'object':   return s.fields.map((f) => f.value);
    case 'array':    return s.elements;
    case 'getField': return [ref(s.object)];
    case 'getIndex': return [ref(s.object), s.index];
    case 'setField': return [ref(s.object), s.value];
    case 'act':      return s.args;
    case 'if':       return [s.guard];
    case 'while':    return [s.guard];
    case 'return':   return s.value === null ? [] : [s.value];
  }
}

// ---------- the copy index ----------

/** Every variable of a copied function body carries the call index. */
const tag = (name: string, c: number): string => `${name}@${c}`;

function tagAtom(a: Atom, c: number): Atom {
  return a.atom === 'var' ? { atom: 'var', name: tag(a.name, c) } : a;
}

/**
 * Rename every variable of a statement into the copy `c`. Party names (`source`, `act`),
 * field names and operators are not variables and are left alone.
 */
function tagStmt(s: Stmt, c: number): Stmt {
  const A = (a: Atom): Atom => tagAtom(a, c);
  const T = (n: string): string => tag(n, c);
  switch (s.s) {
    case 'source':   return { ...s, target: T(s.target) };
    case 'binary':   return { ...s, target: T(s.target), left: A(s.left), right: A(s.right) };
    case 'unary':    return { ...s, target: T(s.target), operand: A(s.operand) };
    case 'call':     return { ...s, target: T(s.target), args: s.args.map(A) };
    case 'copy':     return { ...s, target: T(s.target), value: A(s.value) };
    case 'object':   return { ...s, target: T(s.target),
                              fields: s.fields.map((f) => ({ name: f.name, value: A(f.value) })) };
    case 'array':    return { ...s, target: T(s.target), elements: s.elements.map(A) };
    case 'getField': return { ...s, target: T(s.target), object: T(s.object) };
    case 'getIndex': return { ...s, target: T(s.target), object: T(s.object), index: A(s.index) };
    case 'setField': return { ...s, object: T(s.object), value: A(s.value) };
    case 'act':      return { ...s, args: s.args.map(A) };
    case 'if':       return { ...s, guard: A(s.guard),
                              then: s.then.map((t) => tagStmt(t, c)),
                              else: s.else.map((t) => tagStmt(t, c)) };
    case 'while':    return { ...s, guard: A(s.guard), body: s.body.map((t) => tagStmt(t, c)) };
    case 'return':   return { ...s, value: s.value === null ? null : A(s.value) };
  }
}

// ---------- construction ----------
//
// Nodes are allocated in SOURCE ORDER, so a node's id is its position in the printed
// program: a structured node comes before the nodes of its body, and its synthetic tail
// (`join`, a loop `exit`, a copy `exit`) comes after them. A statement's fall-through edge
// is therefore wired after its node exists, not before.

interface Builder {
  readonly nodes: CfgNode[];
  readonly succ: Map<NodeId, NodeId[]>;
  readonly functions: ReadonlyMap<string, AnfFunction>;
  copies: number;
}

/**
 * Where the `return`s of one copy collect. The exit they go to does not exist while the body
 * is being emitted — it comes after it — so the return nodes are gathered here and wired to
 * the exit once it does.
 */
interface ReturnSink {
  /** ret_f@c, or none at the top level, where a `return` assigns nothing. */
  readonly variable: string | null;
  readonly nodes: NodeId[];
}

interface Frame {
  readonly sink: ReturnSink;
  readonly inloop: boolean;
}

function add(
  b: Builder, kind: NodeKind, defined: readonly string[], atoms: readonly Atom[],
  pos: Pos | null, inloop: boolean,
  stmt: Stmt | null = null, transfer: 'identity' | 'statement' = 'statement',
  structure: Structure | null = null,
): NodeId {
  const id = b.nodes.length;
  b.nodes.push({ id, kind, defined, atoms, pos, inloop, stmt, transfer, structure });
  b.succ.set(id, []);
  return id;
}

const edge = (b: Builder, from: NodeId, to: NodeId): void => { b.succ.get(from)!.push(to); };

/** Structure is filled in once a structured node's children exist. */
function setStructure(b: Builder, id: NodeId, structure: Structure): void {
  b.nodes[id] = { ...b.nodes[id]!, structure };
}

/**
 * Wire what follows a statement. Control leaves a structured node from its synthetic tail,
 * not from the node itself; a `return` is a terminator and leaves from nowhere.
 */
function wireNext(b: Builder, id: NodeId, next: NodeId): void {
  const n = b.nodes[id]!;
  if (n.kind === 'return') return;
  const st = n.structure;
  if (st === null) { edge(b, id, next); return; }
  edge(b, st.of === 'if' ? st.join : st.exit, next);
}

/** The node control enters a block at: its first node, or whatever follows an empty block. */
const headOf = (ids: readonly NodeId[], ifEmpty: NodeId): NodeId => ids[0] ?? ifEmpty;

/** Wire the block's tail to `after`. An empty block has no tail; its caller handles that. */
function wireTail(b: Builder, ids: readonly NodeId[], after: NodeId): void {
  const last = ids[ids.length - 1];
  if (last !== undefined) wireNext(b, last, after);
}

/**
 * Emit a block, in order. `after` is where it falls through to, or `null` when the caller
 * wires the tail itself because that node does not exist yet.
 */
function emitBlock(
  b: Builder, stmts: readonly Stmt[], after: NodeId | null, frame: Frame,
): NodeId[] {
  const ids = stmts.map((s) => emitStmt(b, s, frame));
  for (let i = 0; i + 1 < ids.length; i++) wireNext(b, ids[i]!, ids[i + 1]!);
  if (after !== null) wireTail(b, ids, after);
  return ids;
}

function emitStmt(b: Builder, s: Stmt, frame: Frame): NodeId {
  if (s.s === 'if') {
    const n = add(b, 'if', [], atomsOf(s), s.pos, frame.inloop, s);
    const thenIds = emitBlock(b, s.then, null, frame);
    const elseIds = emitBlock(b, s.else, null, frame);
    const join = add(b, 'join', [], [], null, frame.inloop);
    wireTail(b, thenIds, join);
    wireTail(b, elseIds, join);
    edge(b, n, headOf(thenIds, join));   // an empty branch goes straight to the join
    edge(b, n, headOf(elseIds, join));
    setStructure(b, n, { of: 'if', guard: s.guard, then: thenIds, else: elseIds, join });
    return n;
  }

  if (s.s === 'while') {
    // The node is a HEADER, not a test: 0.4 rotated the guard's computation out of it, so
    // the header only reads the guard variable. Its BODY is what `inloop` is about, and the
    // header itself is created by the nesting it sits in.
    const n = add(b, 'while', [], atomsOf(s), s.pos, frame.inloop, s);
    const bodyIds = emitBlock(b, s.body, n, { ...frame, inloop: true });
    const exit = add(b, 'exit', [], [], null, frame.inloop);
    edge(b, n, headOf(bodyIds, n));   // an empty body sends the header back to itself
    edge(b, n, exit);
    setStructure(b, n, { of: 'while', guard: s.guard, body: bodyIds, exit });
    return n;
  }

  if (s.s === 'return') {
    // A TERMINATOR: it goes to the enclosing copy's exit and has NO sequential successor.
    // Its transfer IS the assignment ret_f@c := a.
    const n = add(b, 'return', frame.sink.variable === null ? [] : [frame.sink.variable],
      atomsOf(s), s.pos, frame.inloop, s);
    frame.sink.nodes.push(n);
    return n;
  }

  const f = s.s === 'call' && s.program ? b.functions.get(s.callee) : undefined;
  if (s.s === 'call' && f !== undefined) return emitCall(b, s, f, frame);

  // Any other statement, a library call included, is an ordinary sequence node.
  // (A `call` marked `program` whose callee is not a function of P cannot arise from an
  // admitted program: 0.2 refuses function literals, so no declared name can be bound to
  // anything else callable. It is drawn as an ordinary node.)
  return add(b, s.s, definedBy(s), atomsOf(s), s.pos, frame.inloop, s);
}

function emitCall(
  b: Builder, s: Stmt & { s: 'call' }, f: AnfFunction, frame: Frame,
): NodeId {
  const c = ++b.copies;
  const ret = tag(`ret_${f.name}`, c);

  // n — the call node, also the structured node. It defines y SYNTACTICALLY ONLY: y's
  // reaching definition is the copy's exit, so n carries the identity transfer.
  const n = add(b, 'call', [s.target], s.args, s.pos, frame.inloop, s, 'identity');

  // e_f@c — the entry binds p₁@c := a₁ … p_m@c := a_m in ONE node, and USES the caller's
  // arguments. No position: it is printed at the head of the copy's body.
  const entry = add(b, 'entry', f.params.map((p) => tag(p, c)), s.args, null, frame.inloop);

  const sink: ReturnSink = { variable: ret, nodes: [] };
  const bodyIds = emitBlock(b, f.body.map((t) => tagStmt(t, c)), null,
    { sink, inloop: frame.inloop });

  // x_f@c — the exit binds y := ret_f@c. This is where y is actually defined. If f has no
  // return, nothing assigns ret_f@c and the exit binds y from ⊥, which is the right answer.
  const exit = add(b, 'exit', [s.target], [{ atom: 'var', name: ret }], null, frame.inloop);
  wireTail(b, bodyIds, exit);          // the fall-through, absent when the tail is a return
  for (const r of sink.nodes) edge(b, r, exit);

  edge(b, n, entry);
  edge(b, entry, headOf(bodyIds, exit));
  setStructure(b, n, { of: 'call', callee: f.name, entry, body: bodyIds, exit });
  return n;
}

export function buildCfg(program: AnfProgram): Cfg {
  const functions = new Map<string, AnfFunction>();
  for (const f of program.functions) functions.set(f.name, f);

  const b: Builder = { nodes: [], succ: new Map(), functions, copies: 0 };

  // The program is entry · nodes · exit. A `return` at the top level assigns nothing and
  // goes to the program exit.
  const sink: ReturnSink = { variable: null, nodes: [] };
  const entry = add(b, 'entry', [], [], null, false);
  const body = emitBlock(b, program.body, null, { sink, inloop: false });
  const exit = add(b, 'exit', [], [], null, false);
  wireTail(b, body, exit);
  for (const r of sink.nodes) edge(b, r, exit);
  edge(b, entry, headOf(body, exit));

  const pred = new Map<NodeId, NodeId[]>();
  for (const n of b.nodes) pred.set(n.id, []);
  for (const [from, tos] of b.succ) for (const to of tos) pred.get(to)!.push(from);

  return { nodes: b.nodes, entry, body, exit, succ: b.succ, pred };
}

// ---------- printing ----------

const atomText = (a: Atom): string =>
  a.atom === 'var' ? a.name
    : a.value.lit === 'string' ? JSON.stringify(a.value.value)
    : a.value.lit === 'null' || a.value.lit === 'undefined' ? a.value.lit
    : String(a.value.value);

/** One line per node: id, kind, what it defines, what it reads, inloop, successors. */
export function printCfg(cfg: Cfg): string {
  return cfg.nodes.map((n) => {
    const defines = n.defined.length === 0 ? '' : ` ${n.defined.join(', ')} :=`;
    const reads = n.atoms.length === 0 ? '' : ` ${n.atoms.map(atomText).join(', ')}`;
    const loop = n.inloop ? '  [inloop]' : '';
    const succ = (cfg.succ.get(n.id) ?? []).join(', ');
    return `${String(n.id).padStart(3)}  ${n.kind.padEnd(9)}${defines}${reads}${loop}`
      + `${succ === '' ? '' : `   -> ${succ}`}`;
  }).join('\n');
}
