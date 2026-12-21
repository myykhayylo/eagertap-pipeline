// Print.
//
// Input:  the CFG (Step 1) and its body lists, the control dependence (Step 2), the network
//         and the cut.
// Output: two program texts — the SERVICE slice and the PLATFORM code — and the captures
//         that tie them together.
//
// The ANF is reprinted as it stands, with two kinds of annotation added:
//
//     capture(x)           on the service side, after the definition whose value crosses
//     x = receive(x)       on the platform side, for each of those captures
//
// The capture POINT is still computed and kept on each Capture record: it decides WHERE the
// annotation is placed and keys the uniqueness test below. It is simply not printed.
//
// The one statement form that is genuinely changed is the call: 0.4 moved the receiver into
// the argument list, and Print puts it back.
//
// A structure is printed WHOLE on the side its header is on. The network ties an `if` or a
// `while` to everything it governs with ∞ edges in both directions, so a region cannot be
// split; a region whose header is not on this side is skipped entirely, body included.

import type {
  Atom, Capture, Cfg, CfgNode, ControlDependence, CutResult, NetVertex, Network, NodeId,
  Printed, Stmt,
} from './types.js';

export type { Capture, Printed };

const atom = (a: Atom): string =>
  a.atom === 'var' ? a.name
    : a.value.lit === 'string' ? JSON.stringify(a.value.value)
    : a.value.lit === 'null' || a.value.lit === 'undefined' ? a.value.lit
    : String(a.value.value);

/** One ANF statement, as a line. A call is put back the way it was written. */
export function statementText(s: Stmt): string {
  switch (s.s) {
    case 'source':   return `${s.target} = ${s.party}`;
    case 'copy':     return `${s.target} = ${atom(s.value)}`;
    case 'unary':    return `${s.target} = ${s.operator}${atom(s.operand)}`;
    case 'binary':   return `${s.target} = ${atom(s.left)} ${s.operator} ${atom(s.right)}`;
    case 'object':
      return `${s.target} = { ${s.fields.map((f) => `${f.name}: ${atom(f.value)}`).join(', ')} }`;
    case 'array':    return `${s.target} = [${s.elements.map(atom).join(', ')}]`;
    case 'getField': return `${s.target} = ${s.object}.${s.field}`;
    case 'getIndex': return `${s.target} = ${s.object}[${atom(s.index)}]`;
    case 'setField': return `${s.object}.${s.field} = ${atom(s.value)}`;
    case 'act':      return `${s.party}.${s.action}(${s.args.map(atom).join(', ')})`;
    case 'return':   return s.value === null ? 'return' : `return ${atom(s.value)}`;
    case 'call': {
      const args = s.args.map(atom);
      // 0.4 put the receiver at position 1 of a method call; the surface form takes it back.
      if (s.callform === 'method')
        return `${s.target} = ${args[0] ?? ''}.${s.callee}(${args.slice(1).join(', ')})`;
      if (s.callform === 'new') return `${s.target} = new ${s.callee}(${args.join(', ')})`;
      return `${s.target} = ${s.callee}(${args.join(', ')})`;
    }
    case 'if':       return `if (${atom(s.guard)}) {`;
    case 'while':    return `while (${atom(s.guard)}) {`;
  }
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

export function printSplit(
  cfg: Cfg, cd: ControlDependence, net: Network, result: CutResult,
): Printed {
  if (!result.ok)
    return { service: `// ${result.reason}`, tap: `// ${result.reason}`, captures: [] };

  const sideOf = (n: NodeId): 'service' | 'tap' =>
    result.S.has(`n${n}`) ? 'service' : 'tap';

  // CS_service — the nodes whose value the cut sends across. Every severed edge of a finite
  // cut is a priced one, and a priced edge always leaves the vertex of the node that
  // produced the value, so `from` names a node here.
  const crossing = new Set<NodeId>();
  for (const e of result.cut) {
    const n = net.nodeOf.get(e.from as NetVertex);
    if (n !== undefined) crossing.add(n);
  }

  // ---- where a value is captured ----
  //
  // A definition that sits inside a region is captured AFTER that region, not inside it:
  // the region is wholly at one party and the reader is outside it, so the value is taken
  // once, at the exit, with whatever the last iteration left. Outside any region, the
  // capture goes right after the definition.
  const outermost = (n: NodeId): NodeId | null => {
    let here: NodeId | null = null;
    let at: NodeId = n;
    const seen = new Set<NodeId>([n]);
    for (;;) {
      const up = (cd.cd.get(at) ?? [])[0];
      if (up === undefined || seen.has(up)) return here;
      seen.add(up);
      here = up;
      at = up;
    }
  };
  const pointOf = (n: NodeId): string => {
    const region = outermost(n);
    return region === null ? `p_n${n}` : `exit_n${region}`;
  };

  const captures: Capture[] = [];
  /**
   * A capture is a UNIT, keyed by (variable, point) — not by the node that produced it. A
   * variable defined on both branches of an `if` has two defining nodes, both severed by
   * the cut and both captured at the structure's exit, but only ONE value is ever sent
   * there: exactly one branch runs. Emitting it twice would send it twice and receive it
   * twice.
   */
  const taken = new Set<string>();
  /** Capture lines that must wait for a region to close, keyed by the region's header. */
  const deferred = new Map<NodeId, string[]>();

  const serviceLines: string[] = [];
  const tapLines: string[] = [];

  const emit = (ids: readonly NodeId[], side: 'service' | 'tap', depth: number): void => {
    const pad = '  '.repeat(depth);
    const lines = side === 'service' ? serviceLines : tapLines;
    for (const id of ids) {
      const node = cfg.nodes[id] as CfgNode | undefined;
      if (node === undefined || node.stmt === null) continue;   // join, exit: no statement
      if (sideOf(id) !== side) continue;                        // the other party's

      const st = node.structure;
      if (st !== null && st !== undefined && st.of !== 'call') {
        lines.push(`${pad}${statementText(node.stmt)}`);
        if (st.of === 'if') {
          emit(st.then, side, depth + 1);
          if (st.else.length > 0) { lines.push(`${pad}} else {`); emit(st.else, side, depth + 1); }
        } else {
          emit(st.body, side, depth + 1);
        }
        lines.push(`${pad}}`);
        for (const line of deferred.get(id) ?? []) lines.push(`${pad}${line}`);
        deferred.delete(id);
        continue;
      }

      lines.push(`${pad}${statementText(node.stmt)}`);

      if (side !== 'service' || !crossing.has(id)) continue;
      const x = assigned(node.stmt);
      if (x === undefined) continue;
      const point = pointOf(id);
      if (taken.has(`${x}|${point}`)) continue;        // one unit, one capture
      taken.add(`${x}|${point}`);
      captures.push({ node: id, variable: x, point });
      const line = `capture(${x})`;
      const region = outermost(id);
      if (region === null) lines.push(`${pad}${line}`);
      else {
        let queue = deferred.get(region);
        if (queue === undefined) { queue = []; deferred.set(region, queue); }
        queue.push(line);
      }
    }
  };

  emit(cfg.body, 'service', 0);
  // A region whose header is NOT on the service side never closes there, so anything it
  // deferred would be lost. That cannot happen while regions are indivisible; if it ever
  // does, the lines are emitted at the end rather than dropped.
  for (const [, queue] of deferred) for (const line of queue) serviceLines.push(line);
  deferred.clear();

  // The platform runs after the services reply, so every received value is bound before the
  // platform's own code. The point is not printed, so two captures of ONE variable at two
  // points would print identically; `taken` below keys on (variable, point), so each pair is
  // emitted once, and on this corpus no applet captures one variable at two points.
  const receives = captures.map((c) => `${c.variable} = receive(${c.variable})`);
  emit(cfg.body, 'tap', 0);
  for (const [, queue] of deferred) for (const line of queue) tapLines.push(line);

  const service = serviceLines.length === 0
    ? '// nothing is computed at the service'
    : serviceLines.join('\n');
  const body = tapLines.length === 0 ? ['// nothing is computed at the platform'] : tapLines;
  const tap = [...receives, ...body].join('\n');

  return { service, tap, captures };
}

// ---------- printing ----------

export function printPrinted(r: Printed): string {
  return [
    '--- the service slice ---',
    r.service,
    '--- the platform code ---',
    r.tap,
  ].join('\n');
}
