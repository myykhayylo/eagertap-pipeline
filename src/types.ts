// Shared types. No stage logic lives here.

// ---------- src: the source catalog ----------

export type PartyName = string;
/** A set of party atoms, e.g. ["Trakt"] or ["TAP"]. */
export type Term = readonly string[];

export type AttributeKind = 'string' | 'number' | 'boolean' | 'null' | 'object' | 'array';

export interface Attribute {
  readonly name: string;
  readonly kind: AttributeKind;
  /**
   * kind scalar -> []
   * kind object -> the OBJECT's attributes
   * kind array  -> the attributes of ONE ELEMENT, not of the array
   */
  readonly children: readonly Attribute[];
}

export interface SrcEntry {
  readonly term: Term;
  readonly attributes: readonly Attribute[];
}

// ---------- lib: the library catalog ----------

export type Position = number; // 1-based; 1 is the receiver of a method call

/** αᵢ | {TAP} | ⊔ of those | default (the join of ALL arguments) */
export type TermExpr =
  | { readonly arg: Position }
  | { readonly tap: true }
  | { readonly join: readonly TermExpr[] }
  | { readonly default: true };

/** Exactly ONE clause, never a list. */
export type AliasClause =
  | { readonly clause: 'scalar' }
  | { readonly clause: 'sameAs'; readonly position: Position }
  | { readonly clause: 'newObject'; readonly reachable: readonly Position[] };

export type ShapeExpr =
  | { readonly kind: 'string' | 'number' | 'boolean' | 'null' }
  | { readonly kind: 'object'; readonly fields: readonly { name: string; shape: ShapeExpr }[] }
  | { readonly kind: 'array'; readonly element: ShapeExpr }
  | { readonly shapeOf: Position }
  | { readonly elementShapeOf: Position }
  | { readonly maxOf: readonly Position[] };

/**
 * A lib row. catalogs/lib.json is populated BY HAND, so the four value fields are
 * `null` until an entry is filled in. `isPopulated` narrows an entry to PopulatedLibEntry;
 * nothing downstream may read a null field.
 */
export interface LibEntry {
  readonly origin: {
    readonly label: TermExpr | null;
    /** position -> term expression */
    readonly writes: Readonly<Record<string, TermExpr>>;
  };
  readonly duplicable: boolean | null;
  readonly alias: {
    readonly result: AliasClause | null;
    /** position -> the positions that become reachable from it */
    readonly writes: Readonly<Record<string, readonly Position[]>>;
    readonly reads: readonly Position[];
  };
  readonly shape: {
    readonly result: ShapeExpr | null;
    /** position -> the shape written into it */
    readonly written: Readonly<Record<string, ShapeExpr>>;
  };
}

/** A lib row with every required field filled in. */
export interface PopulatedLibEntry extends LibEntry {
  readonly origin: LibEntry['origin'] & { readonly label: TermExpr };
  readonly duplicable: boolean;
  readonly alias: LibEntry['alias'] & { readonly result: AliasClause };
  readonly shape: LibEntry['shape'] & { readonly result: ShapeExpr };
}

/** A well-formedness violation, reported rather than thrown. */
export interface Violation {
  readonly where: string;
  readonly rule: string;
  readonly detail: string;
}

// ---------- 0.2 Admit ----------

/** A refused construct, named with its position, as 0.2 requires. */
export interface Refusal {
  readonly construct: string;
  readonly line: number;
  readonly column: number;
  readonly detail?: string;
}

export type AdmitResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly refusals: readonly Refusal[] };

// ---------- the ANF program (0.4's output) ----------

export interface Pos { readonly line: number; readonly column: number }

export type Literal =
  | { readonly lit: 'number'; readonly value: number }
  | { readonly lit: 'string'; readonly value: string }
  | { readonly lit: 'boolean'; readonly value: boolean }
  | { readonly lit: 'null' }
  | { readonly lit: 'undefined' };

/** a ::= x | k */
export type Atom =
  | { readonly atom: 'var'; readonly name: string }
  | { readonly atom: 'lit'; readonly value: Literal };

/** How Print must put a call back: the flag 0.4 sets and ONLY Print reads. */
export type CallForm = 'bare' | 'method' | 'new';

export type Stmt =
  | { readonly s: 'source';   readonly target: string; readonly party: string; readonly pos: Pos }
  | { readonly s: 'binary';   readonly target: string; readonly operator: string;
      readonly left: Atom; readonly right: Atom; readonly pos: Pos }
  | { readonly s: 'unary';    readonly target: string; readonly operator: string;
      readonly operand: Atom; readonly pos: Pos }
  | { readonly s: 'call';     readonly target: string; readonly callee: string;
      readonly args: readonly Atom[]; readonly callform: CallForm;
      readonly program: boolean; readonly pos: Pos }
  | { readonly s: 'copy';     readonly target: string; readonly value: Atom; readonly pos: Pos }
  | { readonly s: 'object';   readonly target: string;
      readonly fields: readonly { readonly name: string; readonly value: Atom }[];
      readonly pos: Pos }
  | { readonly s: 'array';    readonly target: string; readonly elements: readonly Atom[];
      readonly pos: Pos }
  | { readonly s: 'getField'; readonly target: string; readonly object: string;
      readonly field: string; readonly pos: Pos }
  | { readonly s: 'getIndex'; readonly target: string; readonly object: string;
      readonly index: Atom; readonly pos: Pos }
  | { readonly s: 'setField'; readonly object: string; readonly field: string;
      readonly value: Atom; readonly pos: Pos }
  | { readonly s: 'act';      readonly party: string; readonly action: string;
      readonly args: readonly Atom[]; readonly pos: Pos }
  | { readonly s: 'if';       readonly guard: Atom; readonly then: readonly Stmt[];
      readonly else: readonly Stmt[]; readonly pos: Pos }
  | { readonly s: 'while';    readonly guard: Atom; readonly body: readonly Stmt[];
      readonly pos: Pos }
  | { readonly s: 'return';   readonly value: Atom | null; readonly pos: Pos };

export interface AnfFunction {
  readonly name: string;
  readonly params: readonly string[];
  readonly body: readonly Stmt[];
  readonly pos: Pos;
}

/** Prog ::= F … F ; B */
export interface AnfProgram {
  readonly functions: readonly AnfFunction[];
  readonly body: readonly Stmt[];
}

// ---------- the CFG (Step 1's output) ----------

export type NodeId = number;

/** A statement's kind, plus the three synthetic kinds. */
export type NodeKind = Stmt['s'] | 'entry' | 'exit' | 'join';

/** What a structured node holds besides its four attributes. */
export type Structure =
  | { readonly of: 'if'; readonly guard: Atom;
      readonly then: readonly NodeId[]; readonly else: readonly NodeId[];
      readonly join: NodeId }
  | { readonly of: 'while'; readonly guard: Atom;
      readonly body: readonly NodeId[]; readonly exit: NodeId }
  | { readonly of: 'call'; readonly callee: string;
      readonly entry: NodeId; readonly body: readonly NodeId[]; readonly exit: NodeId };

export interface CfgNode {
  readonly id: NodeId;
  readonly kind: NodeKind;
  /**
   * The variables the node defines. One for an ordinary statement, none for an `if`, a
   * `while` or an `act`, and m for a call entry, which binds p₁@c … p_m@c in ONE node.
   */
  readonly defined: readonly string[];
  /** The atoms the node reads. */
  readonly atoms: readonly Atom[];
  /** `null` on a synthetic node: it has no statement, so it has no position in P. */
  readonly pos: Pos | null;
  /** Created inside a `while`'s BODY, at any depth through function copies. */
  readonly inloop: boolean;
  /** The statement the node carries; `null` on a synthetic node. */
  readonly stmt: Stmt | null;
  /**
   * `identity` on a program-function call node: pt, Γ, Sh and RD are unchanged there, the
   * defined variable is syntactic only, and term(n) = ∅. Every other node transfers its
   * statement.
   */
  readonly transfer: 'identity' | 'statement';
  readonly structure: Structure | null;
}

export interface Cfg {
  /** Indexed by id. */
  readonly nodes: readonly CfgNode[];
  /** The program's entry · nodes · exit. */
  readonly entry: NodeId;
  readonly body: readonly NodeId[];
  readonly exit: NodeId;
  readonly succ: ReadonlyMap<NodeId, readonly NodeId[]>;
  readonly pred: ReadonlyMap<NodeId, readonly NodeId[]>;
}

// ---------- Step 2's output ----------

export interface ControlDependence {
  /** m ∈ pdom(n) iff every path from n to the exit passes through m. */
  readonly pdom: ReadonlyMap<NodeId, ReadonlySet<NodeId>>;
  /** The post-dominator tree, rooted at the exit, which has none. */
  readonly ipdom: ReadonlyMap<NodeId, NodeId | null>;
  /** CD(n). Total: every node has an entry, possibly empty. */
  readonly cd: ReadonlyMap<NodeId, readonly NodeId[]>;
}

// ---------- Step 3's output ----------

/** A site is named by the node that allocates it; an attribute site extends its parent. */
export type Site = string;

export type PtMap = ReadonlyMap<string, ReadonlySet<Site>>;

export interface PointsTo {
  readonly ptIn: ReadonlyMap<NodeId, PtMap>;
  readonly ptOut: ReadonlyMap<NodeId, PtMap>;
  readonly c: ReadonlyMap<Site, ReadonlySet<Site>>;
  /** Every site the program allocates, leaves included. C is TOTAL over this set. */
  readonly sites: ReadonlySet<Site>;
  readonly unresolved: readonly { readonly name: string; readonly arity: number;
                                  readonly pos: Pos; readonly why: string }[];
}

/**
 * The catalogs, as a parameter so a test can supply rows. A stage defaults to the real
 * ones. `lib.json` is populated by hand, so a row may exist with null value fields.
 */
export interface Catalog {
  readonly lib?: (name: string, arity: number) => LibEntry | undefined;
  readonly src?: (party: string) => SrcEntry | undefined;
}

// ---------- Step 4's output ----------

/** A set of party atoms as the analysis carries it. */
export type TermSet = ReadonlySet<string>;

export type GammaMap = ReadonlyMap<string, TermSet>;

/** A catalog row a stage could not read; reported, never guessed. */
export interface CatalogGap {
  /** `src(P)` for a party, `name/arity` for a library call. */
  readonly what: string;
  readonly pos: Pos | null;
  readonly why: string;
}

/** Step 4's name for it. */
export type OriginUnresolved = CatalogGap;

export interface Origins {
  readonly gammaIn: ReadonlyMap<NodeId, GammaMap>;
  readonly gammaOut: ReadonlyMap<NodeId, GammaMap>;
  /** ONE map, no node index, never killed. TOTAL over Step 3's sites. */
  readonly gammaSite: ReadonlyMap<Site, TermSet>;
  /** Total: every node has an entry, possibly empty. */
  readonly pc: ReadonlyMap<NodeId, TermSet>;
  /** Total: every node has an entry, possibly empty. */
  readonly term: ReadonlyMap<NodeId, TermSet>;
  readonly unresolved: readonly OriginUnresolved[];
}


// ---------- Step 5's output ----------

/** A variable name, or an allocation site: Key := Var ∪ Sites. */
export type RdKey = string;

/** One dataflow fact: for each key, the nodes whose definition may be current. */
export type RdState = ReadonlyMap<RdKey, ReadonlySet<NodeId>>;

export interface ReachingDefinitions {
  readonly rdIn: ReadonlyMap<NodeId, RdState>;
  readonly rdOut: ReadonlyMap<NodeId, RdState>;
  /** TOTAL: every node's state has an entry for each of these. */
  readonly keys: ReadonlySet<RdKey>;
  readonly unresolved: readonly CatalogGap[];
}

// ---------- Step 6's output ----------

export type PdgEdgeKind = 'value' | 'governs';

/**
 * UNLABELLED, as "Step 6 — PDG (new)" writes it: the key k that justifies a value edge is
 * existentially quantified, so one edge per (from, to) pair and the key is not stored.
 */
export interface PdgEdge {
  readonly from: NodeId;
  readonly to: NodeId;
  readonly kind: PdgEdgeKind;
}

export interface Pdg {
  /** The CFG's nodes minus an `if`'s join and a `while`'s exit. */
  readonly nodes: ReadonlySet<NodeId>;
  readonly edges: readonly PdgEdge[];
  /** uses(n). TOTAL over `nodes`; VARIABLES only — (new) has no heap edges. */
  readonly uses: ReadonlyMap<NodeId, ReadonlySet<string>>;
}

/** (new) is a RESTRICTED language: a program outside it is refused, like 0.2 and 0.4.1. */
export type PdgResult =
  | { readonly ok: true; readonly pdg: Pdg }
  | { readonly ok: false; readonly refusals: readonly Refusal[] };

// ---------- Step 8's output ----------

export interface Demand {
  /** The nodes placement must account for. A subset of the PDG's nodes. */
  readonly demanded: ReadonlySet<NodeId>;
  /**
   * TRUE while Step 8 is the ASSUMPTION "every node is demanded" rather than the backward
   * slice from the act nodes. Nothing downstream may treat an assumed demand as a slice.
   */
  readonly assumed: boolean;
}

// ---------- Step 7's domain and output ----------

/**
 * A shape is a PRICE, not a type. The domain is a TOTAL ORDER by `size` below, so the join
 * is a maximum, never a unification: at a merge the value is one of the two, never both.
 * `fields` is kept SORTED BY NAME, which makes the canonical form canonical.
 */
export type Shape =
  | { readonly s: 'absent' }                                   // ⊥: nothing assigned yet
  | { readonly s: 'boolean' }
  | { readonly s: 'null' }
  | { readonly s: 'number' }
  | { readonly s: 'string' }
  | { readonly s: 'object'; readonly fields: readonly { readonly name: string;
                                                        readonly shape: Shape }[] }
  | { readonly s: 'array'; readonly element: Shape }
  | { readonly s: 'opaque' };                                  // ⊤

export type ShapeMap = ReadonlyMap<string, Shape>;

export interface Shapes {
  readonly shIn: ReadonlyMap<NodeId, ShapeMap>;
  readonly shOut: ReadonlyMap<NodeId, ShapeMap>;
  /** TOTAL over Step 3's sites. */
  readonly shSite: ReadonlyMap<Site, Shape>;
  readonly unresolved: readonly CatalogGap[];
}

// ---------- Network, Cut and Print ----------

/** `s`, `t`, `n12` for a program node, `n12_out` for a fan-out vertex. */
export type NetVertex = string;

export interface NetEdge {
  readonly from: NetVertex;
  readonly to: NetVertex;
  /** `Infinity` marks an edge that cannot be cut: a constraint, not a price. */
  readonly capacity: number;
  /** The shape being priced, on a priced edge; `null` on an ∞ edge. */
  readonly shape: Shape | null;
  readonly why: string;
}

export interface Network {
  readonly vertices: ReadonlySet<NetVertex>;
  readonly edges: readonly NetEdge[];
  /** The program node a vertex stands for. `s`, `t` and `n_out` have none. */
  readonly nodeOf: ReadonlyMap<NetVertex, NodeId>;
  /** legal(n): term(n) when |term(n)| ≤ 1, otherwise {TAP}. */
  readonly legal: ReadonlyMap<NodeId, ReadonlySet<string>>;
}

export type CutResult =
  | {
      readonly ok: true;
      /** The service side, containing `s`. */
      readonly S: ReadonlySet<NetVertex>;
      /** The platform side, containing `t`. */
      readonly T: ReadonlySet<NetVertex>;
      /** The edges from S to T — what the split pays for. */
      readonly cut: readonly NetEdge[];
      readonly value: number;
    }
  | {
      readonly ok: false;
      /** Every s–t cut severs an ∞ edge: no split of this program exists in this mode. */
      readonly reason: string;
    };

export interface Capture {
  readonly node: NodeId;
  readonly variable: string;
  /** `p_n3` after a node, or `exit_n7` after the control structure it sits in. */
  readonly point: string;
}

export interface Printed {
  readonly service: string;
  readonly tap: string;
  readonly captures: readonly Capture[];
}
