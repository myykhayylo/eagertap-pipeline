// Stage 0.3 — Rename apart.
//
// Input:  the admitted AST.
// Output: AST_1 — the same tree with every BINDING given a name unique in the program.
//
// "Scope resolution, then α-renaming: each declaration gets a fresh name, each use is
//  rewritten to the name of its binder. After this, a variable name means one binding
//  program-wide, and no later step needs scopes."
//
// FREE IDENTIFIERS ARE LEFT UNTOUCHED. 0.4's classifier asks "is X bound in the program?",
// and after this stage that question is answered by whether the name was renamed.
//
// The input is not mutated: the tree is cloned first.

import type { File } from '@babel/types';

interface Node { type: string; [k: string]: unknown }

/** A lexical scope: function scopes hold params and `var`, block scopes hold let/const. */
interface Scope {
  readonly kind: 'program' | 'function' | 'block';
  readonly parent: Scope | null;
  /** source name -> fresh name */
  readonly names: Map<string, string>;
}

export function renameApart(ast: File): File {
  const tree = clone(ast) as unknown as Node;
  let counter = 0;
  const fresh = (name: string): string => `${name}$${++counter}`;

  const program = tree['program'] as Node;
  const top: Scope = { kind: 'program', parent: null, names: new Map() };
  declareInScope(program, top, fresh, { function: true, block: true });
  renameBody(program, top, fresh);

  return tree as unknown as File;
}

// ---------- declaring ----------

interface What { readonly function: boolean; readonly block: boolean }

/**
 * Adds the bindings a scope owns. `function: true` collects `var` and function declarations
 * from the whole subtree (hoisting, stopping at nested functions); `block: true` collects
 * let/const and function declarations of this block only.
 */
function declareInScope(node: Node, scope: Scope, fresh: (n: string) => string, what: What): void {
  const body = (node['body'] as unknown) ?? [];
  const stmts: Node[] = Array.isArray(body) ? (body as Node[])
    : isNode(body) && body.type === 'BlockStatement' ? ((body['body'] as Node[] | undefined) ?? [])
    : [];

  if (what.block)
    for (const s of stmts) {
      if (s.type === 'VariableDeclaration' && s['kind'] !== 'var') declarePattern(s, scope, fresh);
      if (s.type === 'FunctionDeclaration') declareId(s['id'], scope, fresh);
    }

  if (what.function) hoistVars(stmts, scope, fresh);
}

/** `var` is function-scoped: collect it from the whole subtree, not crossing into functions. */
function hoistVars(stmts: readonly Node[], scope: Scope, fresh: (n: string) => string): void {
  const visit = (n: unknown): void => {
    if (Array.isArray(n)) { for (const c of n) visit(c); return; }
    if (!isNode(n)) return;
    if (isFunction(n)) return;                             // a nested function owns its vars
    if (n.type === 'VariableDeclaration' && n['kind'] === 'var') declarePattern(n, scope, fresh);
    for (const k of Object.keys(n)) if (k !== 'loc') visit(n[k]);
  };
  for (const s of stmts) visit(s);
}

function declarePattern(decl: Node, scope: Scope, fresh: (n: string) => string): void {
  for (const d of (decl['declarations'] as Node[] | undefined) ?? []) declareId(d['id'], scope, fresh);
}

function declareId(id: unknown, scope: Scope, fresh: (n: string) => string): void {
  if (!isNode(id) || id.type !== 'Identifier') return;     // destructuring is refused at 0.2
  const name = String(id['name']);
  if (!scope.names.has(name)) scope.names.set(name, fresh(name));
}

// ---------- renaming ----------

function lookup(scope: Scope | null, name: string): string | undefined {
  for (let s = scope; s !== null; s = s.parent) {
    const found = s.names.get(name);
    if (found !== undefined) return found;
  }
  return undefined;                                        // free: leave it alone
}

/** Renames every identifier under `node` that resolves to a binding, opening scopes as it goes. */
function renameBody(node: Node, scope: Scope, fresh: (n: string) => string): void {
  for (const key of Object.keys(node)) {
    if (key === 'loc') continue;
    renameValue(node[key], scope, fresh, node, key);
  }
}

function renameValue(
  value: unknown, scope: Scope, fresh: (n: string) => string, parent: Node, key: string,
): void {
  if (Array.isArray(value)) {
    for (const c of value) renameValue(c, scope, fresh, parent, key);
    return;
  }
  if (!isNode(value)) return;
  const n = value;

  // positions where an Identifier is NOT a use
  if (n.type === 'MemberExpression') {
    renameValue(n['object'], scope, fresh, n, 'object');
    if (n['computed'] === true) renameValue(n['property'], scope, fresh, n, 'property');
    return;                                                // o.f — `f` is a field name
  }
  if (n.type === 'ObjectProperty' && n['computed'] !== true) {
    renameValue(n['value'], scope, fresh, n, 'value');
    return;                                                // { a: … } — `a` is a field name
  }

  if (n.type === 'Identifier') {
    const renamed = lookup(scope, String(n['name']));
    if (renamed !== undefined) n['name'] = renamed;
    return;
  }

  if (isFunction(n)) {
    const inner: Scope = { kind: 'function', parent: scope, names: new Map() };
    for (const p of (n['params'] as unknown[] | undefined) ?? []) declareId(p, inner, fresh);
    declareInScope(n, inner, fresh, { function: true, block: true });
    // the function's own name was declared in the ENCLOSING scope; rename it there
    const id = n['id'];
    if (isNode(id) && id.type === 'Identifier') {
      const renamed = lookup(scope, String(id['name']));
      if (renamed !== undefined) id['name'] = renamed;
    }
    for (const p of (n['params'] as unknown[] | undefined) ?? [])
      if (isNode(p) && p.type === 'Identifier') {
        const renamed = inner.names.get(String(p['name']));
        if (renamed !== undefined) p['name'] = renamed;
      }
    renameValue(n['body'], inner, fresh, n, 'body');
    return;
  }

  if (n.type === 'BlockStatement') {
    const inner: Scope = { kind: 'block', parent: scope, names: new Map() };
    declareInScope(n, inner, fresh, { function: false, block: true });
    renameBody(n, inner, fresh);
    return;
  }

  renameBody(n, scope, fresh);
}

// ---------- helpers ----------

const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const isFunction = (n: Node): boolean => FUNCTIONS.has(n.type);

const isNode = (v: unknown): v is Node =>
  typeof v === 'object' && v !== null && typeof (v as { type?: unknown }).type === 'string';

function clone(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clone);
  if (value === null || typeof value !== 'object') return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = clone(v);
  return out;
}
