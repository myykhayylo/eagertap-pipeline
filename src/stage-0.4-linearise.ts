// Stage 0.4 — Linearise.
//
// Input:  AST_1 (0.3.2's output).
// Output: the ANF program.
//
// Administrative normal form, bottom up over expressions: every subexpression is named,
// so every operand is an ATOM. Two things deserve care.
//
// THE CLASSIFIER. `X.y(…)` matches several rows and `X.y` matches two, so the branches are
// tried IN THIS ORDER:
//     1. X is DEFINED IN THE PROGRAM     -> the o.l / o.f row   (callform = method)
//     2. the WHOLE dotted path ∈ act     -> act P.a.m(ā)
//     3. X ∈ dom(src)                    -> the P.f row
//     4. "X.y" ∈ dom(lib), ANY arity     -> the l(ē) row        (callform = bare)
//     5. otherwise                       -> left for 0.4.1 to refuse
//
// Branch 2 is decided by the CATALOG, never by the shape: an action call and a method call
// on source data are syntactically identical.
//     IfNotifications.sendNotification.setMessage(m)   -> act        (declared in act)
//     Meta.currentUserTime.hour()                      -> source/get/call (not declared)
// Each setter is its own act node: setters appear in different branches, so they cannot be
// aggregated per action without losing control flow.
// Branch 1 MUST be first: TriggerEvent.getFullYear(), Sunrise.getHours() and friends are
// capitalised PROGRAM variables, not namespaces. There is no `L.l` row and none is needed:
// a dotted name is ONE name, so Math.floor(y) uses the plain l(ē) row.
//
// LOOP ROTATION. `while (e) B` emits the guard's computation TWICE — once before the loop
// and once at the end of the body — with distinct temporaries and the same guard variable.
// Only the second copy is inside the loop. The `while a do` node is a HEADER: it evaluates
// nothing and only reads the atom.
//
// callform is set here, carried on the statement, and read ONLY by Print.

import type { File } from '@babel/types';
import { isAction, src } from './catalog.js';
import type { AnfFunction, AnfProgram, Atom, Pos, Stmt } from './types.js';

interface Node { readonly type: string; readonly [k: string]: unknown }

export function linearise(ast: File): AnfProgram {
  const program = (ast as unknown as Node)['program'] as Node;
  const stmts = (program['body'] as Node[] | undefined) ?? [];
  const ctx = new Ctx(declaredNames(stmts));

  const functions: AnfFunction[] = [];
  const body: Stmt[] = [];
  for (const s of stmts) {
    if (s.type === 'FunctionDeclaration') functions.push(ctx.fn(s));
    else ctx.stmt(s, body);
  }
  return { functions, body: [...ctx.sourcePreamble(), ...body] };
}

// ---------- the context: fresh names, and the one source node per party ----------

class Ctx {
  private counter = 0;
  private readonly sources = new Map<string, string>();   // party -> the variable holding it
  private readonly sourceStmts: Stmt[] = [];

  constructor(private readonly declared: ReadonlySet<string>) {}

  fresh(): string { return `$t${++this.counter}`; }
  isDeclared(name: string): boolean { return this.declared.has(name); }

  /**
   * `x = source P` ONCE per party, at the top of the PROGRAM — not at the top of whatever
   * block first reads it. "A source is therefore never inside a loop."
   */
  sourceOf(party: string, pos: Pos): string {
    const existing = this.sources.get(party);
    if (existing !== undefined) return existing;
    const target = this.fresh();
    this.sources.set(party, target);
    this.sourceStmts.push({ s: 'source', target, party, pos });
    return target;
  }

  /** The source statements, in the order the parties were first read. */
  sourcePreamble(): readonly Stmt[] { return this.sourceStmts; }

  fn(node: Node): AnfFunction {
    const params = ((node['params'] as Node[] | undefined) ?? [])
      .map((p) => String(p['name']));
    const body: Stmt[] = [];
    const block = node['body'] as Node | undefined;
    for (const s of (block?.['body'] as Node[] | undefined) ?? []) this.stmt(s, body);
    const id = node['id'] as Node | undefined;
    return { name: String(id?.['name'] ?? ''), params, body, pos: posOf(node) };
  }

  // ---------- statements ----------

  stmt(node: Node, out: Stmt[]): void {
    const pos = posOf(node);
    switch (node.type) {
      case 'VariableDeclaration':
        for (const d of (node['declarations'] as Node[] | undefined) ?? []) {
          const id = d['id'] as Node;
          const init = d['init'];
          if (!isNode(init)) continue;                       // `let x` with no initialiser
          this.assignTo(String(id['name']), init, out, pos);
        }
        return;

      case 'ExpressionStatement': {
        const e = node['expression'] as Node;
        if (e.type === 'AssignmentExpression') { this.assignment(e, out); return; }
        this.expr(e, out);                                   // an action, or a bare call
        return;
      }

      case 'IfStatement': {
        const guard = this.expr(node['test'] as Node, out);
        out.push({
          s: 'if', guard,
          then: this.block(node['consequent']),
          else: this.block(node['alternate']),
          pos,
        });
        return;
      }

      case 'WhileStatement': { this.whileLoop(node['test'] as Node, node['body'], out, pos); return; }

      case 'ForStatement': { this.forLoop(node, out, pos); return; }

      case 'BlockStatement':
        for (const s of (node['body'] as Node[] | undefined) ?? []) this.stmt(s, out);
        return;

      case 'ReturnStatement': {
        const arg = node['argument'];
        out.push({ s: 'return', value: isNode(arg) ? this.expr(arg, out) : null, pos });
        return;
      }

      case 'EmptyStatement': return;
      default: return;
    }
  }

  /** `while (e) B  ->  ⟦e⟧ defining a ;  while a do ( ⟦B⟧ ; ⟦e⟧ defining a )` */
  private whileLoop(test: Node, body: unknown, out: Stmt[], pos: Pos): void {
    const guard = this.expr(test, out);
    const inner: Stmt[] = this.block(body) as Stmt[];
    const again = this.expr(test, inner);
    if (guard.atom === 'var' && !(again.atom === 'var' && again.name === guard.name))
      inner.push({ s: 'copy', target: guard.name, value: again, pos });
    out.push({ s: 'while', guard, body: inner, pos });
  }

  /** `for (init; test; update) B` is a `while` over an index. */
  private forLoop(node: Node, out: Stmt[], pos: Pos): void {
    const init = node['init'];
    if (isNode(init)) this.stmt(
      init.type === 'VariableDeclaration' ? init
        : { type: 'ExpressionStatement', expression: init, loc: init['loc'] } as Node, out);
    const test = node['test'];
    const body: Stmt[] = this.block(node['body']) as Stmt[];
    const update = node['update'];
    if (isNode(update)) this.stmt(
      { type: 'ExpressionStatement', expression: update, loc: update['loc'] } as Node, body);
    if (!isNode(test)) { out.push({ s: 'while', guard: lit(true), body, pos }); return; }

    const guard = this.expr(test, out);
    const again = this.expr(test, body);
    if (guard.atom === 'var' && !(again.atom === 'var' && again.name === guard.name))
      body.push({ s: 'copy', target: guard.name, value: again, pos });
    out.push({ s: 'while', guard, body, pos });
  }

  private block(node: unknown): Stmt[] {
    const out: Stmt[] = [];
    if (isNode(node)) this.stmt(node, out);
    return out;
  }

  private assignment(e: Node, out: Stmt[]): void {
    const pos = posOf(e);
    const left = e['left'] as Node;
    if (left.type === 'Identifier') { this.assignTo(String(left['name']), e['right'] as Node, out, pos); return; }
    // o.f = e  ->  y = ⟦o⟧; a = ⟦e⟧; set y.f := a      (indexed writes are refused at 0.2)
    const object = this.expr(left['object'] as Node, out);
    const value = this.expr(e['right'] as Node, out);
    const field = String((left['property'] as Node)['name']);
    if (object.atom === 'var') out.push({ s: 'setField', object: object.name, field, value, pos });
  }

  /**
   * `x = e  ->  x = ⟦e⟧`. Every expression row names its result in a FRESH variable, so
   * this is always a copy. The redundant-looking copy is what the 0.4 table specifies; it is
   * not an optimisation this stage is allowed to make.
   */
  private assignTo(target: string, e: Node, out: Stmt[], pos: Pos): void {
    out.push({ s: 'copy', target, value: this.expr(e, out), pos });
  }

  // ---------- expressions: every one returns an ATOM ----------

  expr(node: Node, out: Stmt[]): Atom {
    const pos = posOf(node);
    const target = (): string => this.fresh();

    switch (node.type) {
      case 'Identifier':        return { atom: 'var', name: String(node['name']) };
      case 'NumericLiteral':    return lit(Number(node['value']));
      case 'StringLiteral':     return lit(String(node['value']));
      case 'BooleanLiteral':    return lit(Boolean(node['value']));
      case 'NullLiteral':       return { atom: 'lit', value: { lit: 'null' } };

      case 'UnaryExpression': {
        const operand = this.expr(node['argument'] as Node, out);
        const t = target();
        out.push({ s: 'unary', target: t, operator: String(node['operator']), operand, pos });
        return { atom: 'var', name: t };
      }

      case 'LogicalExpression': return this.logical(node, out, pos, target());
      case 'ConditionalExpression': {
        const guard = this.expr(node['test'] as Node, out);
        const t = target();
        const thenB: Stmt[] = []; const elseB: Stmt[] = [];
        this.assignTo(t, node['consequent'] as Node, thenB, pos);
        this.assignTo(t, node['alternate'] as Node, elseB, pos);
        out.push({ s: 'if', guard, then: thenB, else: elseB, pos });
        return { atom: 'var', name: t };
      }

      case 'BinaryExpression': {
        const left = this.expr(node['left'] as Node, out);
        const right = this.expr(node['right'] as Node, out);
        const t = target();
        out.push({ s: 'binary', target: t, operator: String(node['operator']), left, right, pos });
        return { atom: 'var', name: t };
      }

      case 'ObjectExpression': {
        const fields = ((node['properties'] as Node[] | undefined) ?? []).map((p) => ({
          name: String((p['key'] as Node)['name'] ?? (p['key'] as Node)['value']),
          value: this.expr(p['value'] as Node, out),
        }));
        const t = target();
        out.push({ s: 'object', target: t, fields, pos });
        return { atom: 'var', name: t };
      }

      case 'ArrayExpression': {
        const elements = ((node['elements'] as Node[] | undefined) ?? [])
          .map((el) => this.expr(el, out));
        const t = target();
        out.push({ s: 'array', target: t, elements, pos });
        return { atom: 'var', name: t };
      }

      case 'MemberExpression':  return this.member(node, out, pos, target);
      case 'CallExpression':
      case 'NewExpression':     return this.call(node, out, pos, target);

      default:                  return { atom: 'lit', value: { lit: 'undefined' } };
    }
  }

  /** `e₁ && e₂` and `e₁ || e₂` become an `if`: the ANF has no short-circuiting operator. */
  private logical(node: Node, out: Stmt[], pos: Pos, t: string): Atom {
    const left = this.expr(node['left'] as Node, out);
    const taken: Stmt[] = []; const other: Stmt[] = [];
    const isAnd = node['operator'] === '&&';
    this.assignTo(t, node['right'] as Node, isAnd ? taken : other, pos);
    (isAnd ? other : taken).push({ s: 'copy', target: t, value: left, pos });
    out.push({ s: 'if', guard: left, then: taken, else: other, pos });
    return { atom: 'var', name: t };
  }

  private member(node: Node, out: Stmt[], pos: Pos, target: () => string): Atom {
    if (node['computed'] === true) {
      const object = this.expr(node['object'] as Node, out);
      const index = this.expr(node['property'] as Node, out);
      const t = target();
      if (object.atom === 'var')
        out.push({ s: 'getIndex', target: t, object: object.name, index, pos });
      return { atom: 'var', name: t };
    }
    const field = String((node['property'] as Node)['name']);
    const base = node['object'] as Node;

    // branch 2: a party path — `x = source P` once, then a get
    if (base.type === 'Identifier' && this.isParty(String(base['name']))) {
      const holder = this.sourceOf(String(base['name']), pos);
      const t = target();
      out.push({ s: 'getField', target: t, object: holder, field, pos });
      return { atom: 'var', name: t };
    }

    const object = this.expr(base, out);
    const t = target();
    if (object.atom === 'var')
      out.push({ s: 'getField', target: t, object: object.name, field, pos });
    return { atom: 'var', name: t };
  }

  private call(node: Node, out: Stmt[], pos: Pos, target: () => string): Atom {
    const isNew = node.type === 'NewExpression';
    const callee = node['callee'] as Node;
    const rawArgs = (node['arguments'] as Node[] | undefined) ?? [];

    // a bare name: f(ē) or l(ē)
    if (callee.type === 'Identifier') {
      const name = String(callee['name']);
      const args = rawArgs.map((a) => this.expr(a, out));
      const t = target();
      out.push({
        s: 'call', target: t, callee: name, args,
        callform: isNew ? 'new' : 'bare', program: this.isDeclared(name), pos,
      });
      return { atom: 'var', name: t };
    }

    if (callee.type !== 'MemberExpression' || callee['computed'] === true)
      return { atom: 'lit', value: { lit: 'undefined' } };   // 0.4.1's problem

    // branch 2: the whole dotted path is a declared ACTION
    const path = dottedPath(callee);
    if (path !== undefined && !this.isDeclared(path.root) && isAction(path.full)) {
      const args = rawArgs.map((a) => this.expr(a, out));
      out.push({ s: 'act', party: path.root, action: path.rest, args, pos });
      return { atom: 'lit', value: { lit: 'undefined' } };
    }

    const property = String((callee['property'] as Node)['name']);
    const base = callee['object'] as Node;

    // branch 1: a base defined in the program is a METHOD call — receiver into argument 1
    if (!(base.type === 'Identifier' && !this.isDeclared(String(base['name'])))) {
      const receiver = this.expr(base, out);
      const args = [receiver, ...rawArgs.map((a) => this.expr(a, out))];
      const t = target();
      out.push({
        s: 'call', target: t, callee: property, args,
        callform: isNew ? 'new' : 'method', program: false, pos,
      });
      return { atom: 'var', name: t };
    }

    const root = String(base['name']);

    // branch 3: a dotted lib name is ONE name, and the call is bare
    const dotted = `${root}.${property}`;
    const args = rawArgs.map((a) => this.expr(a, out));
    const t = target();
    out.push({
      s: 'call', target: t, callee: dotted, args,
      callform: isNew ? 'new' : 'bare', program: false, pos,
    });
    return { atom: 'var', name: t };
  }

  private isParty(name: string): boolean {
    return !this.isDeclared(name) && src(name) !== undefined;
  }
}

/** The full dotted path of a member chain, when its root is a plain identifier. */
function dottedPath(n: Node): { root: string; rest: string; full: string } | undefined {
  const parts: string[] = [];
  let cur: unknown = n;
  while (isNode(cur) && cur.type === 'MemberExpression' && cur['computed'] !== true) {
    const p = cur['property'];
    if (!isNode(p) || p.type !== 'Identifier') return undefined;
    parts.unshift(String(p['name']));
    cur = cur['object'];
  }
  if (!isNode(cur) || cur.type !== 'Identifier') return undefined;
  const root = String(cur['name']);
  return { root, rest: parts.join('.'), full: [root, ...parts].join('.') };
}

// ---------- which names the program binds ----------

function declaredNames(stmts: readonly Node[]): Set<string> {
  const out = new Set<string>();
  const visit = (v: unknown): void => {
    if (Array.isArray(v)) { for (const c of v) visit(c); return; }
    if (!isNode(v)) return;
    if (v.type === 'VariableDeclarator') {
      const id = v['id'];
      if (isNode(id) && id.type === 'Identifier') out.add(String(id['name']));
    }
    if (v.type === 'FunctionDeclaration' || v.type === 'FunctionExpression'
        || v.type === 'ArrowFunctionExpression') {
      const id = v['id'];
      if (isNode(id) && id.type === 'Identifier') out.add(String(id['name']));
      for (const p of (v['params'] as Node[] | undefined) ?? [])
        if (p.type === 'Identifier') out.add(String(p['name']));
    }
    for (const k of Object.keys(v)) if (k !== 'loc') visit(v[k]);
  };
  visit(stmts);
  return out;
}

// ---------- printing, for tests and the pipeline tool ----------

export function printAnf(p: AnfProgram): string {
  const fns = p.functions.map(
    (f) => `function ${f.name}(${f.params.join(', ')}) ${blockText(f.body)}`);
  const body = p.body.map(line);
  return [...fns, ...(fns.length > 0 && body.length > 0 ? [''] : []), ...body].join('\n');
}

const atomText = (a: Atom): string =>
  a.atom === 'var' ? a.name
  : a.value.lit === 'null' ? 'null'
  : a.value.lit === 'undefined' ? 'undefined'
  : a.value.lit === 'string' ? JSON.stringify(a.value.value)
  : String(a.value.value);

const blockText = (b: readonly Stmt[]): string =>
  b.length === 0 ? '{ }' : `{ ${b.map(line).join(' ; ')} }`;

function line(s: Stmt): string {
  switch (s.s) {
    case 'source':   return `${s.target} = source ${s.party}`;
    case 'binary':   return `${s.target} = ${atomText(s.left)} ${s.operator} ${atomText(s.right)}`;
    case 'unary':    return `${s.target} = ${s.operator} ${atomText(s.operand)}`;
    case 'call':     return `${s.target} = call ${s.callee}(${s.args.map(atomText).join(', ')})`
                            + `   [${s.callform}${s.program ? ', program' : ''}]`;
    case 'copy':     return `${s.target} = ${atomText(s.value)}`;
    case 'object':   return `${s.target} = { ${s.fields.map((f) => `${f.name}: ${atomText(f.value)}`).join(', ')} }`;
    case 'array':    return `${s.target} = [${s.elements.map(atomText).join(', ')}]`;
    case 'getField': return `${s.target} = get ${s.object}.${s.field}`;
    case 'getIndex': return `${s.target} = get ${s.object}[${atomText(s.index)}]`;
    case 'setField': return `set ${s.object}.${s.field} := ${atomText(s.value)}`;
    case 'act':      return `act ${s.party}.${s.action}(${s.args.map(atomText).join(', ')})`;
    case 'if':       return `if ${atomText(s.guard)} then ${blockText(s.then)}`
                            + ` else ${blockText(s.else)}`;
    case 'while':    return `while ${atomText(s.guard)} do ${blockText(s.body)}`;
    case 'return':   return s.value === null ? 'return' : `return ${atomText(s.value)}`;
  }
}

// ---------- helpers ----------

const lit = (v: number | string | boolean): Atom =>
  typeof v === 'number' ? { atom: 'lit', value: { lit: 'number', value: v } }
  : typeof v === 'string' ? { atom: 'lit', value: { lit: 'string', value: v } }
  : { atom: 'lit', value: { lit: 'boolean', value: v } };

const isNode = (v: unknown): v is Node =>
  typeof v === 'object' && v !== null && typeof (v as { type?: unknown }).type === 'string';

function posOf(n: Node): Pos {
  const loc = n['loc'] as { start?: { line?: number; column?: number } } | undefined;
  return { line: loc?.start?.line ?? 0, column: loc?.start?.column ?? 0 };
}
