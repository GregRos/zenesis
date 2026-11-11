# zenesis-schema

[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Emitting TypeScript

`ZsWorld` and source-independent `ImportContext` bookkeeping live in
`@zenesis/schema`. This package keeps AST conversion, source printing, and
filesystem output.

```ts
import { ZsWorld } from "@zenesis/schema"
import { TsEmitter } from "@zenesis/generate"
import { z } from "zod"

const world = ZsWorld.create("models")
world.File("models", function* () {
    yield this.TypeAlias("Name", z.string())
})

const emitter = new TsEmitter({ root: "out" })
emitter._emitWorld(world)
```

`TsEmitterOptions` requires `root`, the output directory. `_emitWorld(world)`
writes all world files, and `_emitFile(file)` writes one file's contents.
Both methods are synchronous, append `.ts` to file names, and create output
directories as needed. Local imports are relative to the importing file and include `.js` extensions
for Node.js ESM; external module specifiers are preserved. Filesystem and generation errors
propagate to the caller.

Replace `world.emitSync({ outDir })` with
`new TsEmitter({ root: outDir })._emitWorld(world)`.

## Zod 4 compatibility

The generator dispatches on native Zod 4 kinds and Zenesis custom kinds. It
handles unified enums/discriminated unions, multi-value literals, partial
records, native
function input/output schemas, and the new object/array definition shapes.
Tuple rest types are emitted as arrays.
Definition inspection uses Zod 4's `.def` API, including when traversing
Zenesis declarations and members.
Module generation emits all declarations retained by a module scope, including
non-yielded local declarations. Only declarations with `.def.exported === true`
(those yielded by the module scope) receive an `export` modifier.
Declaration references use schema's `SchemaMap`, keyed by `def.id`, not by
schema object identity.
Metadata, description, and refinement clones therefore reference the same
declaration instead of introducing duplicate declarations or name collisions.

`ZsDeclMethod` emits method signatures in interfaces and method declarations in
classes, with one signature per overload. `ZsDeclProperty` always emits a property,
including when its schema is a function or an intersection of functions.
`ZsDeclCallSignatures.create([fn, otherFn])` is a structural member, not a schema,
and is converted by member generation rather than type-expression generation.
Methods and construct signatures also take overload arrays directly; use
`ZsDeclConstructSignature.create([fn])` for a construct-signature member.

The generator uses the `typescript/ast` API. Type-expression dispatch matches
both native string kinds and Zenesis enum kinds to their precise AST node types.

Transforms and pipelines remain explicitly unsupported: their output types
cannot generally be recovered from runtime schemas. Nonoptional wrappers
are also rejected explicitly rather than emitting a misleading optional type.

From this package directory, run `yarn test` for regression tests or
`yarn test:watch` for watch mode. From the repository root, use
`yarn workspace @zenesis/generate test`; `yarn test` runs tests across workspaces.
These commands build the schema dependency first. The package Jest config
imports shared defaults from `../../jest.root.mjs`, including the `ts-jest`
ESM transform. The runner uses Node's experimental VM modules to load
TypeScript's ESM AST API.

This package is ESM-only. Use native `import`/`export`; its JavaScript and
declaration entry points are exposed through the package exports map.
Relative imports in TypeScript source use `.js` extensions, matching the
compiled JavaScript and declarations under `NodeNext`.

From the repository root, run `yarn build:generate` followed by
`yarn workspace @zenesis/generate test:types` to build the generator and
type-check these tests.
