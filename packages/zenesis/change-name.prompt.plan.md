# Parallel declaration model

## Problem and approach

Separate immutable entity structures from their declarations. Structures retain
their encoded TypeScript information but are neither Zod schemas nor valid
container entries. `Declare` creates the appropriate declaration, establishes
its self-reference and evaluation environment, and registers it with its owner.

Construct the alternative model in `packages/zenesis-schema/lib/_new_/`, without
migrating the existing API or generator. Use [the main prompt](./decl-change.prompt.md)
and its confirmed questions and answers as the specification. Ignore
supplementary notes.

## Confirmed boundaries

-   One `def.zsType: "declaration"` for all declaration categories, with `def.inner`
    containing the distinguishing structure.
-   Distinct `ZsDeclareType`, `ZsDeclareMember`, `ZsDeclareGeneric`, and
    `ZsDeclareValue` classes. Type declarations and generic instantiations are
    schemas; generic declarations expose `make` but are not schemas.
-   Lowercase scoped factories and capitalized `Declare`.
-   Named entities require a name; unnamed members use `Declare()`. Allow an
    explicit owner override without allowing named members to omit their names.
-   Attach ownership only at `Declare`, using its explicit owner or the currently
    active origin/async context. Structures and transformations store no owner.
    Missing ownership is an explicit error.
-   Use `ZsGenericClass`, `ZsGenericInterface`, and `ZsGenericTypeAlias` instead of
    the concrete `ZsGeneric` wrapper. Keep `ZsDeclareGeneric`; duplication with
    the ordinary structures is intentional.
-   Include module bodies, ordinary/generic scoped factories, minimal file
    wrappers, and lazy export references.
-   Defer worlds, external imports, import contexts, generator migration,
    compatibility adapters, and new tests.
-   Reuse unchanged foundations. Export the parallel model through its own
    `_new_/index.ts`, not the current public index or package exports.

## Current implementation findings

-   Module factories currently create selfrefs, bind generators, and register
    already-named entities through a shared `_register`.
-   Member bodies cache a single iterable and schema definition, unsuitable for
    sharing one structure across declarations.
-   Classes, interfaces, aliases, and enums currently extend `ZsMonoType`;
    generic structures currently own `make`.
-   Module bodies lazily cache explicit yields, mark them exported, and then
    include registered locals. Preserve these behaviors for new declarations.
-   Existing collections and instantiation types reference legacy declaration
    unions. Do not cast new declarations to legacy classes or widen the public API
    merely to reuse these helpers.
-   Existing schema TypeScript include patterns cover `_new_`. Jest uses the
    existing ESM package configuration.

## Implementation todos

### 1. Recording the confirmed decisions

Completed: planning decisions were recorded in the prompt. Preserve subsequent
user edits to the brief and unrelated draft files.

### 2. Defining the parallel foundations

Add the `ZsStruct` hierarchy, structure/declaration definition contracts, and
encoded-type/member-shape helpers under `_new_/core` and `_new_/declarations`.
Add kind-to-node helpers only where needed.

Keep names, declaration IDs, and export metadata on the appropriate declaration
wrappers. Reuse the mono-type base, shared ID provider, error helpers, and
compatible type utilities. Model named and unnamed member signatures without
accidentally allowing unnamed properties or methods.

Depends on: 1.

### 3. Implementing origin and owner tracking

Add a typed `unctx` tracker with Node async-hooks support enabled by default.
Update the schema workspace dependency manifest and lockfile using Yarn.

Use the referenced tracker draft only as a behavioral starting point. Preserve
ownership during callback execution, iterator creation, `next`, `return`, and
`throw`; forward protocol arguments/results and restore the caller's context
after completion or errors. Do not turn reusable iterables into one shared
iterator. Account for nested and interleaved owners.

Structures do not retain creation ownership. Resolve the owner only at
`Declare`: an explicit owner takes precedence over the currently active ambient
owner. Raise a repository-standard error when neither is available. Factories
must not introduce construction-time owner binding. Body classes activate owner
context throughout iteration.

Depends on: 2.

### 4. Building member structures and reusable bodies

Add property, method, indexer, constructor, call-signature, construct-signature,
and implements/extends structures, plus `ZsDeclareMember`. Preserve member
contributions, overload handling, access information, and class/interface
restrictions while making structure transformations immutable.

Implement `ZsMemberBody` around `TSelf => Iterable<declared members>` with
`create`, `createType`, and `createGeneric`. The low-level callback receives
explicit self and does not implicitly bind `this`.

Keep reusable structure bodies independent of particular declarations. Cache
members, schema maps, and validation schemas in declaration-bound views, not
in one shared iterable on the structure. Retain duplicate-field errors,
inherited contributions, indexer validation, and the distinction between schema
maps and decoded member shapes.

Depends on: 2, 3.

### 5. Building type, generic, and value declarations

Add ordinary class, interface, alias, enum, and value structures and remaining
concrete declaration wrappers. Add separate `ZsGenericClass`,
`ZsGenericInterface`, and `ZsGenericTypeAlias` structures, each owning its body or
definition and immutable variables directly. Remove only the concrete
`ZsGeneric` structure; retain `ZsDeclareGeneric` and the abstract generic base.
Modifiers return new owner-free structures and do not mutate shared definitions
or owned collections.

Ordinary structures keep ordinary selfref and declaration types. Generic
structures keep generic selfref and declaration types. Accept straightforward
duplication between ordinary and generic structures rather than introducing
another wrapper to share their implementations.

Move schema behavior to `ZsDeclareType` and `make` to `ZsDeclareGeneric`.
Implement declaration-aware instantiation and simplified selfref types inside
`_new_` where existing contracts depend on legacy nodes. Reuse ordinary schema
expressions, functions, and type-variable helpers where compatible.

At `Declare`, create the declared selfref and class/interface/alias context.
Adapt user-facing `this` generators to explicit-self bodies here, rather than
in module factories. Evaluate lazily against the declaration, with independent
names, selfrefs, owners, and caches when one structure is declared twice.

Retain applicable generic constraint/default/variance behavior. Do not add a
generic substitution engine or expand recursive inference beyond this change.

Depends on: 2, 3, 4.

### 6. Integrating the parallel module model

Add lowercase module and generic scoped factories, `forall`/`where`,
`ZsModuleBody`, and a minimal file wrapper with typed lazy export references.
Factories create structures; `Declare` registers declarations.

Centralize registration so ordinary and generic factories share the same body.
Deduplicate by declaration ID and preserve insertion order. Add only local
collection adaptations needed where legacy collection constraints prevent reuse.

Bodies accept declarations, not structures. Preserve lazy evaluation, cached
yields, export marking, locals, export lookup, and missing-export errors.
Body classes activate context throughout iteration. Keep file references
independent of deferred world/import-context work.

Depends on: 2, 3, 4, 5.

### 7. Documenting and validating the isolated model

Complete `_new_/index.ts` and add a concise experimental-model section to the
schema README. Do not change current public exports.

Use existing validation:

-   `yarn build:schema` compiles the library, including `_new_`.
-   `yarn workspace @zenesis/schema test:types` checks existing type consumers.
-   Run the schema package's existing `test` script with
    `--runInBand --runTestsByPath` for `containers.test.ts`, `ownership.test.ts`,
    `declarations-and-members.test.ts`, `expressions-and-generics.test.ts`, and
    `methods.test.ts`.

Inspect targeted failures and distinguish pre-existing issues from regressions.
Do not install unrelated tooling, add tests, or migrate current callers.
Compiler validation covers the new implementation; existing tests preserve the
current API but do not fully cover the parallel model's runtime behavior.

Depends on: 2, 3, 4, 5, 6.

## Considerations

-   Declaration-specific caches belong to the declaration even when structures
    share a body definition.
-   The common discriminator deliberately differs from current `zs_` naming:
    the brief explicitly requires `"declaration"`.
-   Check the installed `unctx` API for nested contexts and Node async-hooks
    availability. Avoid global enter/unset patterns that leak owners.
-   Preserve unrelated worktree changes and user draft files.
-   New tests, worlds/import plumbing, and code-generation migration remain
    follow-up work.

## Initial implementation results

The parallel model is implemented under `packages/zenesis-schema/lib/_new_/`.
The existing public entry point and code generator are unchanged. No test files
were added.

-   Schema build and existing type checks pass.
-   In-memory consumer checks confirm decoded output inference and reject
    structures as schemas/container entries, incorrect member names, and invalid
    generic usage.
-   Manual runtime checks pass for lazy caching, declaration-specific recursive
    selfrefs, generics, methods, inheritance, indexers, enum/value declarations,
    owner overrides/errors, immutable transformations, and clone identity.
-   Owner tracking passes native Node async, nested/interleaved context,
    synchronous fallback, and iterator `next`/`return`/`throw` checks.
-   Targeted existing Jest suites report 34 passed and 5 failed tests. The same
    five failures reproduce from an untouched HEAD snapshot: three method
    intersection failures, one ownership expectation, and one object-validation
    expectation. These legacy issues were left unchanged.
-   Formatting passes. ESLint cannot load the existing TypeScript parser because
    of its compiler-API incompatibility (`BarBarToken`); lint tooling was not
    changed.

## Specialized-generic follow-up

Replace the concrete generic wrapper with the three specialized structures,
update generic factories and isolated exports, and tighten ordinary and generic
selfref categories. Keep declaration return categories fixed. Remove structure
owner fields, modifier propagation, and construction-time factory binding.

Validate all three generic kinds, recursive selfrefs, immutable transformations,
independent declarations, and generic output/constraint inference. Check that
creation under owner A followed by declaration under B uses B, declaring outside
all contexts fails, explicit owners win, and saved factories do not revive
creation ownership. Do not add test files.

The follow-up baseline already contains an unrelated `class A` with an
uninitialized `a: never` field in `_new_/declarations/classlike/class.ts`. Preserve
it and distinguish that existing TS2564 diagnostic from any new compiler errors.
The initial build success above describes the earlier implementation, not this
subsequently changed baseline.

### Follow-up results

-   The three specialized generic structures replace the concrete wrapper;
    `ZsDeclareGeneric` remains. Ordinary and generic declaration/selfref
    categories stay fixed, including low-level body compatibility checks.
-   Structures and transformations are owner-free. Named and unnamed
    declarations resolve explicit or currently ambient owners only at `Declare`.
-   Both compilers report only the existing `A.a` TS2564 error. The full schema
    build remains blocked by that unrelated field. In-memory strict consumer
    checks verify output inference for all three generic kinds and reject 32
    invalid usages. Existing declaration-type checks pass.
-   Manual runtime checks pass for recursive ordinary/generic selfrefs, separate
    lazy declaration caches, immutable variable snapshots and transformations,
    named/unnamed owner resolution, explicit overrides, saved factories, module
    exports/locals, concurrent async ownership, and iterator restoration.
-   Existing targeted Jest suites still report 34 passed and the same five
    previously verified baseline failures. No test files were added.
