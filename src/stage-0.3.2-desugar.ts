// Stage 0.3.2 — Desugar template literals and compound assignment.
// Temaplate and compund assignment expansion. 


import type { File } from '@babel/types';

interface Node { type: string; [k: string]: unknown }

const ARITHMETIC = new Set(['+=', '-=', '*=', '/=', '%=']);

export function desugar(ast: File): File {
  const tree = clone(ast) as unknown as Node;
  rewrite(tree);
  return tree as unknown as File;
}

/** Rewrites in place, depth first, replacing children on their parent. */
function rewrite(node: Node): void {
  for (const key of Object.keys(node)) {
    if (key === 'loc') continue;
    const value = node[key];

    if (Array.isArray(value)) {
      const items = value as unknown[];
      for (let i = 0; i < items.length; i++) {
        const child = items[i];
        if (!isNode(child)) continue;
        rewrite(child);
        items[i] = replacement(child) ?? child;
      }
      continue;
    }

    if (!isNode(value)) continue;
    rewrite(value);
    const next = replacement(value);
    if (next !== undefined) node[key] = next;
  }
}

/** The rewritten node, or undefined to keep it. */
function replacement(n: Node): Node | undefined {
  if (n.type === 'TemplateLiteral') return plusChain(n);

  if (n.type === 'AssignmentExpression' && ARITHMETIC.has(String(n['operator']))) {
    const left = n['left'];
    if (!isNode(left) || left.type !== 'Identifier') return undefined;   // member target: leave
    const op = String(n['operator']).slice(0, -1);
    return assign(left, binary(op, clone(left) as Node, n['right'] as Node));
  }

  return undefined;
}

// ---------- builders ----------

function plusChain(tpl: Node): Node {
  const quasis = (tpl['quasis'] as Node[] | undefined) ?? [];
  const exprs = (tpl['expressions'] as Node[] | undefined) ?? [];
  const parts: Node[] = [];

  for (let i = 0; i < quasis.length; i++) {
    const raw = (quasis[i]?.['value'] as { cooked?: string } | undefined)?.cooked ?? '';
    if (raw !== '') parts.push(stringLiteral(raw));
    const e = exprs[i];
    if (e !== undefined) parts.push(call('String', [e]));
  }
  if (parts.length === 0) return stringLiteral('');
  return parts.reduce((acc, p) => binary('+', acc, p));
}

const stringLiteral = (value: string): Node => ({ type: 'StringLiteral', value });
const binary = (operator: string, left: Node, right: Node): Node =>
  ({ type: 'BinaryExpression', operator, left, right });
const assign = (left: Node, right: Node): Node =>
  ({ type: 'AssignmentExpression', operator: '=', left, right });
const call = (callee: string, args: readonly Node[]): Node =>
  ({ type: 'CallExpression', callee: { type: 'Identifier', name: callee }, arguments: [...args] });

// ---------- helpers ----------

const isNode = (v: unknown): v is Node =>
  typeof v === 'object' && v !== null && typeof (v as { type?: unknown }).type === 'string';

function clone(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clone);
  if (value === null || typeof value !== 'object') return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = clone(v);
  return out;
}
