// Stage 0.2 — Admit.
//
// Input:  an AST (0.1's output).
// Output: ok, or the refused constructs with their positions.
//
// The admitted language is the ANF grammar plus the surface forms 0.4 can linearise.
// This stage is the ONLY place the three exclusions are enforced: no callbacks (a function
// literal in argument position is a function used as a value), no regexes, no exceptions.

import { libKeys, src } from './catalog.js';
import type { AdmitResult, Refusal } from './types.js';

interface Node { readonly type: string; readonly [k: string]: unknown }
interface Pos { readonly line: number; readonly column: number }

export function admit(ast: unknown): AdmitResult {
  const refusals: Refusal[] = [];
  const refuse = (construct: string, n: Node, detail?: string): void => {
    const p = posOf(n);
    refusals.push(detail === undefined
      ? { construct, line: p.line, column: p.column }
      : { construct, line: p.line, column: p.column, detail });
  };

  const facts = collect(ast);

  walk(ast, (n) => {
    switch (n.type) {
      case 'RegExpLiteral':        refuse('regex', n); break;
      case 'TryStatement':         refuse('try/catch', n); break;
      case 'BreakStatement':       refuse('break', n); break;
      case 'ContinueStatement':    refuse('continue', n); break;
      case 'WithStatement':        refuse('with', n); break;
      case 'ClassDeclaration':
      case 'ClassExpression':      refuse('class', n); break;
      case 'TaggedTemplateExpression': refuse('tagged template', n); break;
      case 'ForInStatement':       refuse('for-in', n); break;
      case 'ForOfStatement':       refuse('for-of', n); break;
      default: break;
    }
    if (isFunctionNode(n)) {
      if (n['generator'] === true) refuse('generator', n);
      if (n['async'] === true) refuse('async', n);
    }
    if (n.type === 'ObjectMethod' || n.type === 'ClassMethod') {
      if (n['kind'] === 'get') refuse('getter', n);
      if (n['kind'] === 'set') refuse('setter', n);
    }
    if (n.type === 'CallExpression' && isIdentifier(n['callee'], 'eval')) refuse('eval', n);

    // `new` on a program function
    if (n.type === 'NewExpression') {
      const callee = n['callee'] as Node | undefined;
      if (callee !== undefined && callee.type === 'Identifier'
          && facts.programFunctions.has(String(callee['name'])))
        refuse('new on a program function', n);
    }

    // an assignment whose target is a computed member access:  o[e] = …
    if (n.type === 'AssignmentExpression') {
      const left = n['left'] as Node | undefined;
      if (left !== undefined && left.type === 'MemberExpression' && left['computed'] === true)
        refuse('indexed write', n);
    }

    // computed member access on a PARTY or a NON-ARRAY object, with a non-literal key
    if (n.type === 'MemberExpression' && n['computed'] === true) {
      const key = n['property'] as Node | undefined;
      if (key !== undefined && !isLiteralKey(key) && basedOnARecord(n, facts))
        refuse('computed member access', n, 'non-literal key on a record');
    }

    // functions as values: anywhere other than callee position
    if (isFunctionNode(n) && n.type !== 'FunctionDeclaration' && !facts.calleeNodes.has(n))
      refuse('functions as values', n, facts.argumentFunctionLiterals.has(n)
        ? 'function literal as an argument'      // a callback
        : 'function literal as a value');
    if (n.type === 'Identifier' && !facts.calleeNodes.has(n)
        && !facts.boundIdentifiers.has(n) && facts.programFunctions.has(String(n['name'])))
      refuse('functions as values', n, 'program function name as a value');
    if (n.type === 'MemberExpression' && !facts.calleeNodes.has(n) && isLibraryPath(n, facts))
      refuse('functions as values', n, 'library function name as a value');
  });

  for (const r of facts.returnsOutsideAFunction) refuse('return outside a function', r);
  for (const r of facts.earlyReturns) refuse('early return', r);
  for (const f of facts.recursiveFunctions) refuse('recursion', f);

  return refusals.length === 0 ? { ok: true } : { ok: false, refusals };
}

// ---------- the facts one pass cannot give ----------

interface Facts {
  /** Nodes sitting in callee position of a call or `new`. */
  readonly calleeNodes: ReadonlySet<Node>;
  /** Function literals passed as an argument — i.e. callbacks. */
  readonly argumentFunctionLiterals: ReadonlySet<Node>;
  /** Identifier nodes that are a binding occurrence, not a use. */
  readonly boundIdentifiers: ReadonlySet<Node>;
  readonly programFunctions: ReadonlySet<string>;
  /** Variables whose ONLY definition is an object literal. */
  readonly objectLiteralVars: ReadonlySet<string>;
  /** Roots of dotted names in lib, e.g. `Math` from "Math.floor/1". */
  readonly libRoots: ReadonlySet<string>;
  readonly returnsOutsideAFunction: readonly Node[];
  readonly earlyReturns: readonly Node[];
  readonly recursiveFunctions: readonly Node[];
}

function collect(ast: unknown): Facts {
  const calleeNodes = new Set<Node>();
  const argumentFunctionLiterals = new Set<Node>();
  const boundIdentifiers = new Set<Node>();
  const programFunctions = new Set<string>();
  const objectInits = new Map<string, number>();
  const otherInits = new Map<string, number>();
  const returnsOutsideAFunction: Node[] = [];
  const earlyReturns: Node[] = [];

  walk(ast, (n) => {
    if (n.type === 'CallExpression' || n.type === 'NewExpression') {
      const c = n['callee'];
      if (isNode(c)) calleeNodes.add(c);
      for (const a of (n['arguments'] as unknown[] | undefined) ?? [])
        if (isNode(a) && isFunctionNode(a)) argumentFunctionLiterals.add(a);
    }
    if (n.type === 'FunctionDeclaration') {
      const id = n['id'];
      if (isNode(id) && id.type === 'Identifier') {
        programFunctions.add(String(id['name']));
        boundIdentifiers.add(id);
      }
    }
    if (isFunctionNode(n))
      for (const p of (n['params'] as unknown[] | undefined) ?? [])
        if (isNode(p) && p.type === 'Identifier') boundIdentifiers.add(p);
    if (n.type === 'VariableDeclarator') {
      const id = n['id'];
      const init = n['init'];
      if (isNode(id) && id.type === 'Identifier') {
        boundIdentifiers.add(id);
        const name = String(id['name']);
        const bucket = isNode(init) && init.type === 'ObjectExpression' ? objectInits : otherInits;
        bucket.set(name, (bucket.get(name) ?? 0) + 1);
      }
    }
    if (n.type === 'AssignmentExpression') {
      const left = n['left'];
      if (isNode(left) && left.type === 'Identifier')
        otherInits.set(String(left['name']), (otherInits.get(String(left['name'])) ?? 0) + 1);
    }
    if (n.type === 'ObjectProperty' && n['computed'] !== true) {
      const k = n['key'];
      if (isNode(k) && k.type === 'Identifier') boundIdentifiers.add(k);   // a field name
    }
    if (n.type === 'MemberExpression' && n['computed'] !== true) {
      const p = n['property'];
      if (isNode(p) && p.type === 'Identifier') boundIdentifiers.add(p);   // o.f, not a use of f
    }
  });

  // returns: outside a function, and not in tail position
  const inFunction = (node: unknown, fn: Node | null): void => {
    if (!isNode(node)) {
      if (Array.isArray(node)) for (const c of node) inFunction(c, fn);
      return;
    }
    if (node.type === 'ReturnStatement' && fn === null) returnsOutsideAFunction.push(node);
    if (isFunctionNode(node)) {
      for (const r of nonTailReturns(node)) earlyReturns.push(r);
      for (const key of Object.keys(node)) if (key !== 'loc') inFunction(node[key], node);
      return;
    }
    for (const key of Object.keys(node)) if (key !== 'loc') inFunction(node[key], fn);
  };
  inFunction(ast, null);

  const objectLiteralVars = new Set<string>();
  for (const [name, n] of objectInits)
    if (n === 1 && (otherInits.get(name) ?? 0) === 0) objectLiteralVars.add(name);

  const libRoots = new Set<string>();
  for (const [name] of libKeys()) {
    const dot = name.indexOf('.');
    if (dot > 0) libRoots.add(name.slice(0, dot));
  }

  return {
    calleeNodes, argumentFunctionLiterals, boundIdentifiers, programFunctions,
    objectLiteralVars, libRoots,
    returnsOutsideAFunction, earlyReturns,
    recursiveFunctions: findRecursion(ast, programFunctions),
  };
}

/** Returns of `fn` itself (not of a nested function) that are not the last body statement. */
function nonTailReturns(fn: Node): Node[] {
  const body = fn['body'];
  const stmts = isNode(body) && body.type === 'BlockStatement'
    ? ((body['body'] as unknown[] | undefined) ?? []) : [];
  const last = stmts[stmts.length - 1];
  const out: Node[] = [];
  const scan = (node: unknown): void => {
    if (Array.isArray(node)) { for (const c of node) scan(c); return; }
    if (!isNode(node)) return;
    if (isFunctionNode(node)) return;                       // a nested function owns its returns
    if (node.type === 'ReturnStatement' && node !== last) out.push(node);
    for (const key of Object.keys(node)) if (key !== 'loc') scan(node[key]);
  };
  for (const s of stmts) scan(s);
  return out;
}

/** Direct or mutual cycles in the call graph of the program's own functions. */
function findRecursion(ast: unknown, programFunctions: ReadonlySet<string>): Node[] {
  const calls = new Map<string, Set<string>>();
  const nodeOf = new Map<string, Node>();
  const visitFn = (fn: Node, name: string): void => {
    nodeOf.set(name, fn);
    const callees = calls.get(name) ?? new Set<string>();
    walk(fn['body'], (n) => {
      if (n.type !== 'CallExpression') return;
      const c = n['callee'];
      if (isNode(c) && c.type === 'Identifier' && programFunctions.has(String(c['name'])))
        callees.add(String(c['name']));
    });
    calls.set(name, callees);
  };
  walk(ast, (n) => {
    if (n.type !== 'FunctionDeclaration') return;
    const id = n['id'];
    if (isNode(id) && id.type === 'Identifier') visitFn(n, String(id['name']));
  });

  const colour = new Map<string, 0 | 1 | 2>();
  const onCycle = new Set<string>();
  const visit = (name: string): void => {
    colour.set(name, 1);
    for (const next of calls.get(name) ?? []) {
      const c = colour.get(next) ?? 0;
      if (c === 1) { onCycle.add(next); onCycle.add(name); }
      else if (c === 0) { visit(next); if (onCycle.has(next)) onCycle.add(name); }
    }
    colour.set(name, 2);
  };
  for (const name of calls.keys()) if ((colour.get(name) ?? 0) === 0) visit(name);

  const out: Node[] = [];
  for (const name of onCycle) { const f = nodeOf.get(name); if (f !== undefined) out.push(f); }
  return out;
}

// ---------- small predicates ----------

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression',
  'ObjectMethod', 'ClassMethod',
]);
const isFunctionNode = (n: Node): boolean => FUNCTION_TYPES.has(n.type);

const isNode = (v: unknown): v is Node =>
  typeof v === 'object' && v !== null && typeof (v as { type?: unknown }).type === 'string';

const isIdentifier = (v: unknown, name: string): boolean =>
  isNode(v) && v.type === 'Identifier' && v['name'] === name;

const isLiteralKey = (k: Node): boolean =>
  k.type === 'StringLiteral' || k.type === 'NumericLiteral';

/** The leftmost identifier of a member chain, e.g. `Trakt` in Trakt.a.b[c]. */
function rootOf(n: Node): Node | undefined {
  let cur: unknown = n;
  while (isNode(cur) && cur.type === 'MemberExpression') cur = cur['object'];
  return isNode(cur) && cur.type === 'Identifier' ? cur : undefined;
}

/**
 * §4.3's syntactic test: the base is a party path whose src shape is an object, or a
 * variable whose only definition is an object literal. An unknown base is admitted.
 */
function basedOnARecord(n: Node, facts: Facts): boolean {
  const object = n['object'];
  if (!isNode(object)) return false;
  if (object.type === 'ObjectExpression') return true;
  if (object.type === 'Identifier') {
    const name = String(object['name']);
    if (facts.objectLiteralVars.has(name)) return true;
    const entry = src(name);
    if (entry !== undefined) return true;            // a party itself is a record
  }
  if (object.type === 'MemberExpression' && object['computed'] !== true) {
    const root = rootOf(object);
    const prop = object['property'];
    if (root !== undefined && isNode(prop) && prop.type === 'Identifier') {
      const entry = src(String(root['name']));
      const attr = entry?.attributes.find((a) => a.name === String(prop['name']));
      if (attr !== undefined) return attr.kind === 'object';   // array ⇒ admitted
    }
  }
  return false;
}

/** A dotted path whose root is a lib namespace, e.g. Math.floor. */
function isLibraryPath(n: Node, facts: Facts): boolean {
  if (n['computed'] === true) return false;
  const root = rootOf(n);
  return root !== undefined && facts.libRoots.has(String(root['name']));
}

// ---------- traversal ----------

function walk(node: unknown, visit: (n: Node) => void): void {
  if (Array.isArray(node)) { for (const c of node) walk(c, visit); return; }
  if (!isNode(node)) {
    if (typeof node === 'object' && node !== null)
      for (const k of Object.keys(node as object))
        if (k !== 'loc') walk((node as Record<string, unknown>)[k], visit);
    return;
  }
  visit(node);
  for (const k of Object.keys(node)) if (k !== 'loc') walk(node[k], visit);
}

function posOf(n: Node): Pos {
  const loc = n['loc'] as { start?: { line?: number; column?: number } } | undefined;
  return { line: loc?.start?.line ?? 0, column: loc?.start?.column ?? 0 };
}
