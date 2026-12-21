// Stage 0.4.1 — Refusal.
//
// Input:  the ANF program (0.4's output).
// Output: ok, or the library calls that have no entry.
//
// "Refuses a program if the ANF contains a stmt `x = call l(ā)` and (l, |ā|) is NOT in
//  dom(lib)."
//
// The key is the PAIR: hour/1 is the pure getter and hour/2 the mutating setter, so a call
// at an arity the catalog does not declare is refused rather than resolved to the other one.
// A dotted name is ONE name. A call of a PROGRAM function is not checked: it has a body.
//
// TODO(OPEN): 0.4.1 does not check `x = source P` with P ∉ dom(src).
// TODO(OPEN): 0.4.1 does not check `act P.p(ā)` — src has no `actions` field.
// TODO(OPEN): 0.4.1 does not separate `new Date(s)` from `Date(s)`: both key (Date, 1), so
//             one is accepted and analysed as the other. See CatalogDescription DECISION 1.

import { lib } from './catalog.js';
import type { AnfProgram, Pos, Stmt } from './types.js';

export interface MissingEntry {
  readonly name: string;
  readonly arity: number;
  readonly pos: Pos;
}

export type RefusalResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly refusals: readonly MissingEntry[] };

export function refuse(program: AnfProgram): RefusalResult {
  const missing: MissingEntry[] = [];
  const visit = (stmts: readonly Stmt[]): void => {
    for (const s of stmts) {
      switch (s.s) {
        case 'call':
          if (!s.program && lib(s.callee, s.args.length) === undefined)
            missing.push({ name: s.callee, arity: s.args.length, pos: s.pos });
          break;
        case 'if':    visit(s.then); visit(s.else); break;
        case 'while': visit(s.body); break;
        default: break;
      }
    }
  };
  visit(program.body);
  for (const f of program.functions) visit(f.body);
  return missing.length === 0 ? { ok: true } : { ok: false, refusals: missing };
}
