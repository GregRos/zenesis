# zenesis-schema

[![Node.js CI](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml/badge.svg)](https://github.com/GregRos/zenesis-schema/actions/workflows/main.yaml)
[![Coverage Status](https://coveralls.io/repos/github/GregRos/zenesis-schema/badge.svg?branch=master)](https://coveralls.io/github/GregRos/preszr?branch=master)
[![npm](https://img.shields.io/npm/v/zenesis-schema)](https://www.npmjs.com/package/zenesis-schema)

zenesis

## Zod 4

This package uses native Zod 4 schemas (not `zod/v3`). Custom nodes delegate
validation through Zod 4's parsing internals and remain usable inside native
objects, arrays, unions, and refinements.

-   `ZsMonoLike<Type>` is the shared type for native and Zenesis schemas with
    matching input and output types, including value annotations and
    type-expression conversion inputs. Generic constraints that restrict only
    inputs use native `z.ZodType<Output, Input>` so transformed outputs remain
    supported.
-   Native functions use `z.function({ input, output })`; Zenesis functions retain
    their `.args()`, `.rest()`, and `.returns()` builder API.
-   Optional tuple elements now infer optional function parameters.
-   Enum-keyed mapped records require every enum key, matching Zod 4's exhaustive
    record behavior. Use `z.partialRecord` directly when partial records are needed.
-   Zenesis schemas use Zod's native `type: "custom"` discriminator. Their
    `def.zsType` contains a `ZsTypeKind`, such as `"zs_lookup"`, `"zs_function"`,
    or `"zs_type_alias"`. `$ZsTypeDef` combines the native Zod definition with
    custom-node metadata rather
    than widening its `type` field.
-   All Zenesis kind strings use the `zs_` prefix and underscore-separated
    names, including schema, member, declaration, reference, and module kinds.
    This replaces the dashed spelling; enum member names and native Zod kind
    strings are unchanged.
-   `getZsType(schema)` returns `def.zsType` when present, otherwise the native
    `def.type`. It replaces `getTypeKind`; schema `.type` remains `"custom"`.
    `getSchemaKindOf` provides the corresponding type-level discriminator.
-   `ZodTypeNodeTable` contains native nodes without `zsType`;
    `ZsTypeNodeTable` contains only Zenesis nodes with `zsType`. Neither table
    inherits the other.
-   `AnyTypeKind` retains named constants such as `ZodString`, whose values now
    match native Zod 4 kinds (`"string"`). Removed Zod 3-only kinds are not exposed.
-   Read schema and structural-node definitions through `.def`.
    `getZsType`, `getDefOf`, and `getSchemaKindOf` use `.def` as well.
    Use `z.input<Schema>` and `z.output<Schema>` for input/output
    types instead of deprecated fields or `TypeOf`.
-   Member definitions extend `ZsMemberDef` and use `.def.zsType` as their
    discriminator, including type variables. The former `memberName` field has
    been replaced by `zsType`. Structural members and generic/value declarations
    are not Zod schemas and do not have a native `type` field. Modules retain
    their `def.type` module discriminator.
-   Members expose a type-only `__MEMBER_SHAPE__` describing their contribution
    to an object, replacing `__MEMBER_TYPE__`. For example, a property contributes
    `{ name: string }`, and a method contributes `{ run: () => void }`.
    Runtime class and interface `.shape` maps still contain validation schemas.

## Methods and callable properties

`ZsDeclCallSignatures.create([fn, otherFn])` is a structural member containing
one or more call signatures, with `.def.zsType === "zs_call_signatures"`.
It is not a Zod schema and has no parsing or schema-modifier APIs.

Call signatures are converted as members, not as standalone type expressions.
They cannot be passed directly as a property's schema.

`ZsDeclMethod.create(name, overloads)` represents a method. Class and interface
builders return this node from `this.Method(name, fn)` or
`this.Method(name, [fn, otherFn])`. Methods are required and support
`.access("protected")`, remaining part of the inferred and runtime object shape.
Access modifiers only apply to class methods.

`ZsDeclProperty.create(name, type)` always represents a property, even when `type`
is a function schema or an intersection of function schemas. To emit method
declarations, use `ZsDeclMethod` instead. Apply optional and readonly modifiers
to the property's schema before creating the member, for example
`this.Property("callback", fn.optional().readonly())`. Member declarations do not
have `.optional()` or `.readonly()` methods.

Property and method `.access(...)` calls mutate the existing member and return
that same instance, preserving its identity in class and interface bodies.

`this.Implements(contract)` emits only an `implements` clause; it does not
generate member implementations. Declare class members explicitly. Interface
`this.Extends(parent)` emits an `extends` clause. Both still contribute inherited
shapes to runtime validation and decoded types.

## Construct signatures

`ZsConstruct.create([fn, otherFn])` infers the intersection of the functions'
construct signatures, using their decoded parameter and return types. For
example, a schema for `(name: string) => { name: string }` contributes
`new (name: string) => { name: string }`. Inline overload lists and tuples
preserve their declared order; generic function constraints and optional/rest
parameters are retained. Construct signatures remain structural members, not
standalone parsing schemas.

## Mapped record modifiers

`ZsMapped` records support immutable `.modify("readonly", state)` and
`.modify("optional", state)` calls. `ZsModifierState` is `"normal"` for a plain
modifier, `"+"` or `"-"` to add or remove it explicitly, and `null` to omit it.
Both states default to `null` in `.def.modifiers`, described by the exported
`ZsMappedTypeModifiers` interface. `.as()` and `.to()` preserve these states.

Modifiers control emitted TypeScript mapped types. They do not change the
inferred record shape or runtime Zod record validation; enum-keyed records remain
exhaustive even when the emitted properties are optional.

## Generic instantiations

Experimental `_new_2` generic classes, interfaces, and type aliases also expose
`.make(...args)` with the legacy positional constraints: each declared type
variable requires one compatible schema argument. The shared `$MakeFunction`
type returns `ZsInstantiation<Generic, Args>`, retaining the generic target and
the inferred argument tuple in `.def.generic` and `.def.args`. Validation
delegates to the generic's `.instanceSchema` without substituting the arguments.
Type-only generic metadata is grouped under the `__INTERNAL__` symbol:
`vars`, `instanceType`, and, for classes and interfaces, `classShape`.
Experimental class and member shape metadata uses that same symbol, with
`classShape` and `memberShape` fields read through `$ClassShape` and
`$MemberShape`.
Top-level experimental folders (`core`, `declarations`, `members`, and
`providers`) expose barrel modules. Smaller leaf folders with fewer than three
other files do not; import their implementations directly when needed.
Provider infrastructure lives separately in `_new_2/providers/declaration` and
`_new_2/providers/member`, with filenames such as `declaration-provider.ts`,
`declaration-body.ts`, `member-provider.ts`, and `member-body.ts`.
Shared base classes live in `_new_2/core/bases`; ownership contracts and owner
tracking live in `_new_2/core/owners`.

Declaration and member provider producers receive `{ owner, parent }`. `owner`
is the fresh registration owner for that invocation; `parent` is the object
passed to `.provide(parent)`. Composed member producers share this context.
Factories receive that owner explicitly and retain it in the builders they
create, so builders can be declared outside the producer's ambient context.

All experimental member classes expose `create(...data, owner?)`; member
builders only modify attributes and declare nodes, and have no static `create`.
`MemberFactory(parent, owner)` delegates to those member-class methods.
An explicit `Declare` owner overrides the builder owner; without either,
declaration uses the ambient owner.

Experimental modules are available from `_new_2/modules`. `ZsWorld.create(name)`
creates an owner directly, without a builder or `Declare`. Use
`world.file(producer).Declare(path)` and
`world.externalModule().Declare(moduleName)` to register modules with that world.
File producers run lazily with a `DeclarationFactory` as `this`; `.body` caches
their declarations and `.proxy` exposes typed export references.

External modules own imports declared with
`module.import<Type>().Declare(importName)` (or `.import().as<Type>()`).
Files, external modules, and imports also have static `create` methods returning
builders, support `.describe(...)`, and accept explicit owners in `Declare`.
Without an explicit or factory owner they use the ambient owner.
`_requireDefaultOwner` only resolves the owner; registration checks which node
kinds that owner accepts. Names must be unique within an owner.

External imports retain legacy permissive runtime validation; their asserted
TypeScript type does not validate values. `.make(...args)` requires at least one
schema and returns the experimental `ZsInstantiation`, preserving that asserted
output type, the target, argument tuple, and class-shape metadata.

`ZsGeneric.make(...typeArgs)` and `ZsExternalImport.make(...typeArgs)` now return
`ZsInstantiation` schemas rather than proxy references. Their definitions contain
`type: "custom"`, `zsType: ZsTypeKind.ZsInstantiation`, `generic`, and `typeArgs`; use `.def.generic`
and `.def.typeArgs` instead of `.deref()` and `.typeArgs`.
Instantiations are type expressions without declaration IDs. Metadata and
refinement clones retain their generic target and arguments, and validation
delegates to the generic's inner schema or the external import.
Class/interface instantiations expose the inner declaration's `.shape` and
`.body`, so they can be used with `Extends` and `Implements`. Runtime validation
and decoded types retain the inner schema's constraints; instantiation does not
substitute argument schemas into that validation schema.

## Ownership-free declarations and members

Declarations, members, and type variables no longer store `owner` or `ownerType`.
Their type parameters no longer include `Owner`; for example, use
`ZsClass<Name, Parent, Body>`, `ZsInterface<Name, Body>`,
`ZsDeclProperty<Name, Type>`, and `ZsTypeVar<Name, Extends, Default>`.
Factories take only the declaration or member data:
`ZsClass.create(name, body)`, `ZsDeclProperty.create(name, type)`,
`ZsTypeVar.create(name)`, and `ZsGeneric.create(innerType, vars)`.

Module factories keep a reference to their module body. Standalone factories
can be constructed with `new ModuleScopedFactory(body)` or
`new GenericModuleScopedFactory(vars, body)`; omitting the body creates an empty
one. Class bodies still contain their members, and class parents and
self-references are unchanged. The common member definition contains only its
`zsType` discriminator; named members define their own `name`.

## Module declarations and exports

Every declaration created through a module scope is registered with its owning
body by the scope's shared `_register` method. Generic scopes, including those
returned by `.forall()` and `.where()`, register with the same body.
Export metadata belongs to `$ZsExportableTypeDef` for exportable schemas and
`ZsDeclarationDef` for structural declarations; ordinary `$ZsTypeDef` definitions
have no export flag.

Module scope callbacks run lazily on first iteration and their yielded results
are cached. Yielding a declaration registers it if necessary and mutates
`.def.exported` to `true` before returning it. Once the yielded declarations have
been returned, iteration includes the remaining registered declarations in
creation order without exporting them. Repeated iteration does not re-run the
callback, and still includes declarations registered later.

```ts
const file = ZsFile.create("models", function* () {
    const local = this.Class("Local", function* () {})
    yield this.TypeAlias("Public", local)
})
```

Both `Public` and `Local` are in `file.body`, but only `Public` is exported and
available through `file.proxy` or `file.body.pull()`.

### Declaration identity

Declaration factories assign a unique numeric `def.id` in their static `create`
methods using a shared counter-based `IdProvider`. Declaration definitions extend
`$ZsDeclarableTypeDef`; ordinary type expressions have no declaration ID. Scoped
type arguments and mapped keys also have IDs so cloned references resolve within
their original scope.

Cloning a declaration or adding metadata, descriptions, or refinements preserves
its ID. Module iteration and import tracking use that ID rather than object
identity, so a yielded metadata clone exports the declaration once without
emitting its original as a second local declaration. Separate factory calls
produce distinct IDs even when their names match; name collisions still fail.
New class declarations receive new IDs, while `.abstract()` preserves the
existing declaration's ID. Declare inheritance through an `"extends"`
`ZsImplements` member instead of the removed `.child()` helper.

### Schema collections

`SchemaMap<Schema, Value>` and `SchemaSet<Schema>` provide mutable Map/Set-style
collections whose keys extend `ZsDeclarable`: type declarations, external imports,
scoped type arguments or mapped keys, and value declarations. All carry `def.id`;
ordinary Zod schemas are not accepted.
Keys and membership compare declaration IDs, so clones address the same entry.
Iteration returns schemas, never numeric IDs, in insertion order. The first
schema instance is retained; setting through a clone updates the map value
without replacing the original key.

Both classes support iterable construction, `size`, `has`, `delete`, `clear`,
`keys`, `values`, `entries`, `forEach`, and iteration. Maps additionally provide
`get`/`set`, and sets provide `add`.

Module declaration registries and import tracking use these shared collections.

## Worlds and imports

`ZsWorld.create(name)` collects files created by `world.File(name, scope)` and
external modules created by `world.Import(path)`. The read-only `world.files`
and `world.imports` collections expose those objects without evaluating file
scopes. File contents expose a name and iterable body through `ZsFileContents`,
independently of each file's export-specific proxy type.

Files and external modules extend `ZsModule` directly, sharing its definition
and name accessors without an intermediate internal-module base class.

`ImportContext` tracks declaration names, export flags, and imported names
grouped by module path. Its resolver receives an imported schema and returns
the module path; its bookkeeping has no TypeScript AST or source-generation
dependency. Repeated references reuse registered names, while duplicate
declarations, name collisions, and escaped scoped nodes are rejected.

Worlds do not generate or write source. Use `TsEmitter` from `@zenesis/generate`
to emit a world.

## ES modules

This package is ESM-only. Use native `import`/`export`; its JavaScript and
declaration entry points are exposed through the package exports map.
Relative imports in TypeScript source use `.js` extensions so the compiled
JavaScript and declarations resolve directly in Node.js with `NodeNext`.

## Experimental structure/declaration model

The newer internal [builder model](./lib/_new_2/) uses declaration factories
whose methods accept only a producer (or a value annotation) and return a builder;
call `Declare(name)` separately. Declaration `.create` methods accept an optional
owner as their last argument, which factories pass through to the builder.
Builder modifiers preserve that owner. `Declare(name, owner)` overrides it;
otherwise the builder's owner takes precedence over the ambient owner.

Both providers execute low-level producers as `(parent) => Iterable<Nodes>`,
where the parent only needs `def.id: string`. `provide(parent)` creates a fresh
synthetic owner for the call and binds it through `bindProducer`, including lazy
iteration. Declaration results keep their own registrations, exports and lookup
caches. Member results likewise bind the parent and own registration state,
lazy cached iteration, and schema access. Both results are iterable; member
results also expose `.members`. Member schemas are built lazily and cached.
They validate declared properties and methods (using the first method overload),
honor optional fields, and reject duplicate field names. Objects are strict
unless indexers are present; then every indexer validates all object entries.
Constructor and call/construct signature members do not add object fields.
Declaration IDs are `${parent.def.id}:${declarationName}`; named member
IDs are `${parent.def.id}.${memberName}`. Unnamed member IDs are
`${memberType}_${totalMembers}`, using the zero-based count of all members
registered in that invocation, including named members. Static declaration
`.create` methods adapt factory-bound callbacks; providers do not bind factories
to `this`.

The internal [lib/_new_/index.ts](./lib/_new_/index.ts) entry point contains a
parallel model. It is not exposed through package exports and does not replace
the public API described above.

Structures such as `ZsClass`, `ZsProperty`, and `ZsGenericClass` are not schemas.
Their modifiers return new structures. `Declare` creates a separately owned
declaration, with `def.zsType === "declaration"` and the structure in `def.inner`.
Type declarations are Zod-compatible schemas; generic declarations expose
`make`, which returns a schema. Generic structures do not expose `make`.

Generic factories create `ZsGenericClass`, `ZsGenericInterface`, or
`ZsGenericTypeAlias` directly, rather than wrapping an ordinary structure.
Their `Declare` methods return `ZsDeclareGeneric`, and their body contexts
receive generic self-references with `make`. Ordinary structures always return
`ZsDeclareType` and receive schema self-references instead.

```ts
const file = ZsFile.create("models", function* () {
    const user = this.class(function* () {
        yield this.property(z.string()).Declare("name")
        yield this.property(this.self.optional()).Declare("next")
    })
    yield user.Declare("User")
    yield user.Declare("OtherUser")

    yield this.forall("T")
        .class(function* ({ T }) {
            yield this.property(T).Declare("value")
        })
        .Declare("Box")
})
```

Scoped factories are lowercase. Properties and methods require declaration
names; indexers, constructors, implements/extends clauses, call signatures,
and construct signatures use `Declare()` without a name. The class constructor
factory is `this.constructorSignature(args)`.

Structures do not capture or store owners, including after transformations.
Named `Declare(name, owner)` and unnamed `Declare(owner)` use the explicit owner,
or the ambient owner active when `Declare` is called. Creating a structure in
one scope and declaring it in another attaches it to the latter scope.
Declaring without an explicit or ambient owner raises an error.
Ownership is restored across generator iteration and Node async boundaries.
Owners use `_register`, avoiding a collision with Zod's registry API.

Declaration-time binding creates each declaration's self-reference and context,
but bodies remain lazy. Declaring the same structure twice creates separate
member/schema caches and self-references. Low-level `ZsMemberBody.create`,
`createType`, and `createGeneric` callbacks receive self explicitly and do not
bind a `this` parameter. Ordinary and generic structure factories reject bodies
with the opposite selfref category. Their `declarations(self)` method supplies members;
the declaration's bound `body` exposes cached members, `.shape`, and `.schema`.

Only declared entities can enter module/member bodies. Yielded module
declarations are exported; registered declarations that are not yielded remain
local. File proxies expose lazy type/generic export references, not values.
Generic instantiations retain the existing runtime behavior: argument schemas
are recorded, not substituted into the inner validation schema.

Worlds, external imports, import contexts, and code generation for this model
are deferred. The existing public implementation remains unchanged.

## Tests

From this package directory, run `yarn test` to execute the runtime tests,
or `yarn test:watch` for watch mode. From the repository root, use
`yarn workspace @zenesis/schema test`; `yarn test` runs tests across workspaces.
The package Jest config imports shared defaults from `../../jest.root.mjs`.
Jest discovers `test/**/*.test.ts` and transforms TypeScript to ESM with
`ts-jest`. The test scripts enable Node's experimental VM modules; tests using
the `jest` object import it from `@jest/globals`.
The runners suppress `ExperimentalWarning` while leaving other Node warnings visible.

The per-schema suites live separately from the existing integration tests in
`test/schemas/expressions`, `test/schemas/members`, `test/schemas/declarations`,
and `test/schemas/generics`. Each node has its own `.test.ts` file containing
runtime cases and colocated `declare.it` inference cases. Run just these suites
from the repository root with:

```sh
npm test --workspace=@zenesis/schema -- --runInBand test/schemas
```

These suites cover the unambiguous requirements in `test/expression-tests.md`.
Unsupported-member parse errors, readonly property modifiers, mapped modifier
inference, and indexer integration are deferred
where the specification conflicts with existing behavior or APIs. Lookup
runtime validation is also deferred: its current validator is `z.any()`.

From the repository root, run `yarn build:schema` before
`yarn workspace @zenesis/schema test:types` to compile the library and its tests,
including the `declare.it` declaration tests. These are not executed by Jest.
Import the test helpers from `test/d-helpers`:

-   `expect(zs_type_of(schema)).to_equal(type<ExpectedType>)` checks a schema's
    decoded output.
-   `expect(zs_member_shape_of(member)).to_equal(type<ExpectedShape>)` checks a
    member's contribution to an object.
-   `expect(type_of(value)).to_equal(type<ExpectedType>)` checks an ordinary
    value's type using the `declare-it` shorthand.
