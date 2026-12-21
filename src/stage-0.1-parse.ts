// Stage 0.1 — Parse.
//
// Input:  raw JavaScript (the filter code).
// Output: an AST, each node with its position — or a failure, as a VALUE.
//
// "A standard JavaScript parser (ESTree). Nothing of ours; the tree is the parser's."
//
// Ground rule 4: plugins:['typescript'] is NOT optional. 21 corpus segments carry TS
// annotations and fail to parse without it. A parser that throws and is caught somewhere
// silently drops those, which is how the earlier corpus measurements went wrong — so a
// failure here is returned, never thrown.

import { parse } from '@babel/parser';
import type { File } from '@babel/types';

export type ParseResult =
  | { readonly ok: true; readonly ast: File }
  | { readonly ok: false; readonly error: string };

export function parseSource(source: string): ParseResult {
  try {
    const ast = parse(source, {
      plugins: ['typescript'],
      sourceType: 'script',
      errorRecovery: true,
    });
    return { ok: true, ast };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
