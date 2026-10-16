# zenesis-schema
[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Tests

From the repository root, run `yarn test:schema` to execute the runtime tests,
or `yarn test:schema:watch` for watch mode. Jest discovers `test/**/*.test.ts`
and transforms TypeScript with Babel; it does not type-check tests.

Run `yarn test:schema:types` to compile the tests, including the `declare.it`
declaration tests. These check decoded schema types with
`expect(type<z.infer<typeof schema>>).to_equal(type<ExpectedType>)` and are not
executed by Jest.
