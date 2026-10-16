# zenesis-schema
[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Zod 4

This package uses native Zod 4 schemas (not `zod/v3`). Custom nodes delegate
validation through Zod 4's parsing internals and remain usable inside native
objects, arrays, unions, and refinements.

- Native functions use `z.function({ input, output })`; Zenesis functions retain
  their `.args()`, `.rest()`, and `.returns()` builder API.
- Optional tuple elements now infer optional function parameters.
- Enum-keyed mapped records require every enum key, matching Zod 4's exhaustive
  record behavior. Use `z.partialRecord` directly when partial records are needed.
- Custom and native definitions both use `type`. Custom kinds use `zs-`-prefixed
  kebab-case values, such as `"zs-lookup"`, `"zs-overloads"`, and `"zs-type-alias"`.
  `getTypeKind(schema)` reads this shared discriminator; `typeName` is no longer
  used for schema definitions.
- `AnyTypeKind` retains named constants such as `ZodString`, whose values now
  match native Zod 4 kinds (`"string"`). Removed Zod 3-only kinds are not exposed.
- Read schema and structural-node definitions through `.def`.
  `getTypeKind`, `ZodDefOf`, and `ZodKindOf` use `.def` as well.
  Use `z.input<Schema>` and `z.output<Schema>` for input/output
  types instead of deprecated fields or `TypeOf`.
- Member definitions extend `ZsMemberDef` and use `.def.member` as their
  discriminator, including type variables. The former `memberName` field has
  been replaced by `member`.

## Tests

From the repository root, run `yarn test:schema` to execute the runtime tests,
or `yarn test:schema:watch` for watch mode. Jest discovers `test/**/*.test.ts`
and transforms TypeScript with Babel; it does not type-check tests.

Run `yarn test:schema:types` to compile the tests, including the `declare.it`
declaration tests. These check decoded schema types with
`expect(type<z.infer<typeof schema>>).to_equal(type<ExpectedType>)` and are not
executed by Jest.
