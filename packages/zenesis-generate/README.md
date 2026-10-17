# zenesis-schema
[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Zod 4 compatibility

The generator dispatches on native Zod 4 kinds and Zenesis custom kinds. It
handles unified enums/discriminated unions, multi-value literals, partial
records, native
function input/output schemas, and the new object/array definition shapes.
Tuple rest types are emitted as arrays.
Definition inspection uses Zod 4's `.def` API, including when traversing
Zenesis declarations and members.

`ZsMethod` emits method signatures in interfaces and method declarations in
classes, with one signature per overload. `ZsProperty` always emits a property,
including when its schema is a function or an intersection of functions.
`ZsCallSignatures` is a structural member, not a schema, and is converted by
member generation rather than type-expression generation.

Transforms and pipelines remain explicitly unsupported: their output types
cannot generally be recovered from runtime schemas. Nonoptional wrappers
are also rejected explicitly rather than emitting a misleading optional type.

Run `yarn test:generate` from the repository root for regression tests. This
builds the schema dependency first. The runner uses Node's experimental VM
modules to load TypeScript's ESM AST API.
