// T2 — the two catalogs, as data.
//
// src is keyed by PARTY NAME (no arity); lib by (name, arity).
// The key is not the term: src('Meta').term is ['TAP'], and there is no src('TAP').
// A dotted name is ONE name: lib('Math.floor', 1), never lib('floor', 1) on a namespace.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import type {
  Attribute, LibEntry, PartyName, PopulatedLibEntry, Position, ShapeExpr, SrcEntry,
  TermExpr, Violation,
} from './types.js';

const here = dirname(fileURLToPath(import.meta.url));
const load = <T>(file: string): T =>
  JSON.parse(readFileSync(resolve(here, '../catalogs', file), 'utf8')) as T;

const SRC = load<Record<PartyName, SrcEntry>>('src.json');
const LIB = load<Record<string, LibEntry>>('lib.json');
const ACT = new Set<string>(load<string[]>('act.json'));

const libKey = (name: string, arity: number): string => `${name}/${arity}`;

export function src(party: PartyName): SrcEntry | undefined {
  return Object.prototype.hasOwnProperty.call(SRC, party) ? SRC[party] : undefined;
}

export function lib(name: string, arity: number): LibEntry | undefined {
  const k = libKey(name, arity);
  return Object.prototype.hasOwnProperty.call(LIB, k) ? LIB[k] : undefined;
}

export const srcNames = (): PartyName[] => Object.keys(SRC);

/**
 * `act` is a flat SET of full dotted names — party, action, method — and the whole path is
 * ONE name. It is arity-free: 0.4.1 validates the name, not the argument count.
 *
 * Read by 0.4 (classification) and 0.4.1 (validation). NO ANALYSIS READS IT, which is why an
 * entry has no fields: legal takes the party from the ANF node, Step 4 and `uses` compute
 * from the arguments, and Step 8 seeds every act regardless.
 */
export const isAction = (dottedName: string): boolean => ACT.has(dottedName);

export const actNames = (): string[] => [...ACT];

/** True when every required field of the entry has been filled in by hand. */
export function isPopulated(e: LibEntry): e is PopulatedLibEntry {
  return e.origin.label !== null && e.duplicable !== null
      && e.alias.result !== null && e.shape.result !== null;
}

/** The keys still waiting to be filled in in catalogs/lib.json. */
export const unpopulatedLibKeys = (): string[] =>
  Object.entries(LIB).filter(([, e]) => !isPopulated(e)).map(([k]) => k);

/** True when `name` has an entry at ANY arity — 0.4's arity-free question. */
export const libHasName = (name: string): boolean =>
  libKeys().some(([n]) => n === name);

export const libKeys = (): [string, number][] =>
  Object.keys(LIB).map((k) => {
    const i = k.lastIndexOf('/');
    return [k.slice(0, i), Number(k.slice(i + 1))];
  });

// ---------- well-formedness (§3.2) ----------

export function validateCatalogs(): Violation[] {
  const v: Violation[] = [];
  for (const [name, arity] of libKeys()) v.push(...checkLibEntry(name, arity, lib(name, arity)!));
  for (const party of srcNames()) v.push(...checkSrcEntry(party, src(party)!));
  return v;
}

function checkLibEntry(name: string, arity: number, e: LibEntry): Violation[] {
  const where = libKey(name, arity);
  const out: Violation[] = [];
  // An unpopulated entry has nothing to check. unpopulatedLibKeys() reports those.
  if (!isPopulated(e)) return out;
  const aliasWriteDom = Object.keys(e.alias.writes).map(Number);
  const originWriteDom = Object.keys(e.origin.writes).map(Number);

  // 1. duplicable = false whenever alias.writes ≠ ∅
  if (aliasWriteDom.length > 0 && e.duplicable)
    out.push({ where, rule: 'W1 writing disqualifies', detail: 'alias.writes ≠ ∅ but duplicable' });

  // 2. the result clause and the result shape must agree
  const r = e.alias.result;
  const s = e.shape.result;
  const isObjOrArr = 'kind' in s && (s.kind === 'object' || s.kind === 'array');
  if (r.clause === 'newObject' && !isObjOrArr)
    out.push({ where, rule: 'W2 clause/shape agree', detail: 'newObject but shape.result is not object/array' });
  if (r.clause === 'sameAs' && !('shapeOf' in s && s.shapeOf === r.position))
    out.push({ where, rule: 'W2 clause/shape agree', detail: `same-as ${r.position} but shape.result is not "shape of ${r.position}"` });
  if (r.clause === 'scalar' && isObjOrArr)
    out.push({ where, rule: 'W2 clause/shape agree', detail: 'scalar but shape.result is object/array' });

  // 3. dom(origin.writes) = dom(alias.writes)
  if (!sameSet(originWriteDom, aliasWriteDom))
    out.push({ where, rule: 'W3 write domains agree', detail: `origin {${originWriteDom}} vs alias {${aliasWriteDom}}` });

  // 4. alias.reads ∩ dom(alias.writes) = ∅
  const both = e.alias.reads.filter((p) => aliasWriteDom.includes(p));
  if (both.length > 0)
    out.push({ where, rule: 'W4 reads ∩ writes = ∅', detail: `position(s) ${both} are both read and written` });

  // 5. every position mentioned is in 1…arity
  for (const p of positionsOf(e))
    if (!Number.isInteger(p) || p < 1 || p > arity)
      out.push({ where, rule: 'W5 positions in range', detail: `position ${p} outside 1…${arity}` });

  return out;
}

function checkSrcEntry(party: PartyName, e: SrcEntry): Violation[] {
  const out: Violation[] = [];
  if (e.term.length === 0) out.push({ where: party, rule: 'S1 term ≠ ∅', detail: 'empty term' });
  const KINDS = ['string', 'number', 'boolean', 'null', 'object', 'array'];
  const walkAttrs = (attrs: readonly Attribute[], path: string): void => {
    for (const a of attrs) {
      const at = path === '' ? a.name : `${path}.${a.name}`;
      // S3: the kind must be one of the six. A kind outside them has no shape and no site
      // rule, so every analysis downstream would have to guess at it.
      if (!KINDS.includes(a.kind))
        out.push({ where: party, rule: 'S3 kind is one of the six',
                   detail: `${at} has kind "${String(a.kind)}"` });
      const scalarKind = a.kind !== 'object' && a.kind !== 'array';
      if (scalarKind && a.children.length > 0)
        out.push({ where: party, rule: 'S2 scalar is a leaf', detail: `${at} is ${a.kind} with children` });
      walkAttrs(a.children, at);
    }
  };
  walkAttrs(e.attributes, '');
  return out;
}

function positionsOf(e: PopulatedLibEntry): Position[] {
  const ps: Position[] = [...e.alias.reads];
  const fromTerm = (t: TermExpr): void => {
    if ('arg' in t) ps.push(t.arg);
    else if ('join' in t) t.join.forEach(fromTerm);
  };
  const fromShape = (s: ShapeExpr): void => {
    if ('shapeOf' in s) ps.push(s.shapeOf);
    else if ('elementShapeOf' in s) ps.push(s.elementShapeOf);
    else if ('maxOf' in s) ps.push(...s.maxOf);
    else if ('kind' in s && s.kind === 'array') fromShape(s.element);
    else if ('kind' in s && s.kind === 'object') s.fields.forEach((f) => fromShape(f.shape));
  };
  fromTerm(e.origin.label);
  for (const [p, t] of Object.entries(e.origin.writes)) { ps.push(Number(p)); fromTerm(t); }
  for (const [p, js] of Object.entries(e.alias.writes)) { ps.push(Number(p)); ps.push(...js); }
  const r = e.alias.result;
  if (r.clause === 'sameAs') ps.push(r.position);
  else if (r.clause === 'newObject') ps.push(...r.reachable);
  fromShape(e.shape.result);
  for (const [p, s] of Object.entries(e.shape.written)) { ps.push(Number(p)); fromShape(s); }
  return ps;
}

const sameSet = (a: number[], b: number[]): boolean =>
  a.length === b.length && a.every((x) => b.includes(x));
