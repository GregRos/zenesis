# zenesis-schema

[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Emitting TypeScript

`ZsWorld` and file declarations live in `@zenesis/schema`. The generator
collects imports for each output file as it converts references to TypeScript.

```ts
import { ZsWorld } from "@zenesis/schema"
import { TsEmitter } from "@zenesis/generate"
import { z } from "zod"

const world = ZsWorld.create("models")
world.File("models", function* () {
    yield this.TypeAlias("Name", z.string())
})

const emitter = new TsEmitter({ root: "out" })
emitter._generateWorld(world)
```

`TsEmitterOptions` requires `root`, the output directory. `_generateWorld(world)`
writes all world files, and `_generateFile(file)` writes one file's contents.
The emitter combines two independently usable classes:

-   `TsSourceBuilder({ root })` builds one file without filesystem writes.
    `_buildBlueprint(file)` returns a `FileBlueprint` containing imports and
    declarations, and `_buildSourceFile(file)` returns a TypeScript `SourceFile`
    with an absolute output filename under `root`.
-   `TsSourcePrinter()._printFile(source)` prints a `SourceFile` and writes it
    to `source.fileName`, creating output directories as needed. Its native
    printer resources are closed after each call, including on failure.

All methods are synchronous. File names receive a `.ts` extension. Local imports
are relative to the importing file and include `.js` extensions for Node.js ESM;
external module specifiers are preserved. Filesystem and generation errors
propagate to the caller.

Replace `new TsEmitter({ root })._emitWorld(world)` with
`new TsEmitter({ root })._generateWorld(world)`, or call the builder and printer
separately:

```ts
import { TsSourceBuilder, TsSourcePrinter } from "@zenesis/generate"

const builder = new TsSourceBuilder({ root: "out" })
const printer = new TsSourcePrinter()
for (const file of world.files) {
    const source = builder._buildSourceFile(file)
    printer._printFile(source)
}
```

## Zod 4 compatibility

The generator dispatches on native Zod 4 kinds and Zenesis custom kinds. It
handles unified enums/discriminated unions, multi-value literals, partial
records, native
function input/output schemas, and the new object/array definition shapes.
Tuple rest types are emitted as arrays.
Literal generation shares one conversion path for strings, numbers (including
NaN), bigints, booleans, null, and undefined. Undefined produces a keyword type;
the other values produce literal types.
Heritage clauses, type-variable modifiers, readonly/promise wrappers,
nullable/optional unions, `keyof` operators, records, tuples, and mapped types use
recursion-independent helpers; contexts resolve their type expressions before
constructing the AST nodes.
General AST creation helpers are exported with an `_create` prefix from
[create-nodes.ts](src/utils/create-nodes.ts). Ambient references and utility
wrappers live in [create-ambient-type.ts](src/utils/create-ambient-type.ts);
`_createAmbientTypeNode(name, typeArgs?)` takes already resolved type arguments.
Map and Set construction use `_createMapNode` and `_createSetNode` wrappers.
Property access/readonly modifiers use `getPropertyModifiers` from
[tokens.ts](src/utils/tokens.ts). Member contexts resolve parameter schemas
before calling `_createParameter` or `_createRestParameter`; rest parameters
wrap their resolved element type in an array.
Type-variable declarations use `_createTypeParameter` after their constraints
and defaults have been resolved.
Parameter naming reads the schema's `.meta()`: an explicit `name` takes
precedence and preserves `description` unchanged, even if it is absent.
Description-only metadata uses the existing name/description splitting syntax;
missing names fall back to `argN` when the description cannot supply one.
Literal construction lives in
[create-literal-node.ts](src/utils/create-literal-node.ts), which exports
`createLiteralNode` and its `_create...LiteralNode` builders.
Native Zod functions use a shared `zodToZsFunction` conversion before their
parameter and return schemas are resolved.
Definition inspection uses Zod 4's `.def` API, including when traversing
Zenesis declarations and members.
Module generation emits all declarations retained by a module scope, including
non-yielded local declarations. Only declarations with `.def.exported === true`
(those yielded by the module scope) receive an `export` modifier.
Declaration references use schema's `SchemaMap`, keyed by `def.id`, not by
schema object identity.
Scoped type arguments use the same map via their own IDs, without a separate
type-variable cache.
Metadata, description, and refinement clones therefore reference the same
declaration instead of introducing duplicate declarations or name collisions.
`ZsInstantiation` is dispatched through the type-expression cases. Its generic
target is resolved as a declaration reference, and each `.def.typeArgs` schema
is recursively resolved to construct `Target<Args...>`. Instantiations do not
introduce declarations or imports of their own; their targets and arguments do.
This also applies to generic self-references and heritage clauses.

`ZsDeclMethod` emits method signatures in interfaces and method declarations in
classes, with one signature per overload. `ZsDeclProperty` always emits a property,
including when its schema is a function or an intersection of functions.
`ZsDeclCallSignatures.create([fn, otherFn])` is a structural member, not a schema,
and is converted by member generation rather than type-expression generation.
Methods and construct signatures also take overload arrays directly; use
`ZsDeclConstructSignature.create([fn])` for a construct-signature member.
Methods are always required. Optional and readonly property modifiers come from
the property's schema, not member-level modifier methods.
`Implements` and `Extends` emit heritage clauses without generating inherited
members; class members must be declared explicitly.

The generator uses the `typescript/ast` API. Type-expression dispatch is split
into `zodCases`, keyed by native `def.type`, and `zsCases`, keyed by `def.zsType`
on Zenesis `type: "custom"` schemas. `getZsType` resolves the effective kind;
both tables preserve precise AST result types. Structural declaration and member
dispatch also use `def.zsType`.
Schema node tables (`ZodTypeNodeTable` and `ZsTypeNodeTable`) and AST-result tables
(`ZodTsTable` and `ZsTsTable`) are separate, with no cross-table inheritance.
Declaration and member tables contain only Zenesis nodes with `zsType`.

Transforms and pipelines remain explicitly unsupported: their output types
cannot generally be recovered from runtime schemas. Nonoptional wrappers
are also rejected explicitly rather than emitting a misleading optional type.

From this package directory, run `yarn test` for regression tests or
`yarn test:watch` for watch mode. From the repository root, use
`yarn workspace @zenesis/generate test`; `yarn test` runs tests across workspaces.
These commands build the schema dependency first. The package Jest config
imports shared defaults from `../../jest/jest.root.mjs`, including the `ts-jest`
ESM transform. The runner uses Node's experimental VM modules to load
TypeScript's ESM AST API.
The runners suppress `ExperimentalWarning` while leaving other Node warnings visible.

Source-building behavior is tested directly through blueprints and ASTs.
Printer tests use independently constructed ASTs to check filesystem output;
emitter coverage is limited to composing the two stages for a world.
Focused helper suites cover literal/ambient/general AST construction, modifier
handling, heritage clauses, parameter metadata, and native function conversion.
Direct `TypeExprContext` tests cover recursive resolution, shared declaration
references, generic and mapped bindings, shape conversion, and explicit failures.
Direct `MemberContext` tests cover parameter metadata, generic signature mapping,
shared references, heritage resolution, empty class members, and explicit failures.
Direct `TypeDeclContext` tests cover generic declarations, heritage without
automatic member generation, body ordering and caching, shared references, and
failures.

This package is ESM-only. Use native `import`/`export`; its JavaScript and
declaration entry points are exposed through the package exports map.
Relative imports in TypeScript source use `.js` extensions, matching the
compiled JavaScript and declarations under `NodeNext`.

From the repository root, run `yarn build:generate` followed by
`yarn workspace @zenesis/generate test:types` to build the generator and
type-check these tests.
