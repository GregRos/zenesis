# Promote `_new_2` into `lib/` (zenesis-schema)

## Problem
`packages/zenesis-schema/lib/_new_2` holds the new builder/owner-based structures, while `lib/` still
contains the old structures (containers, old declarations/members/generics, IdProvider ids). Old and new
are cross-wired via re-export shims. Goal: make `_new_2` *the* lib, delete old structures, keep a set of
preserved modules (adapted to the new core), and update tests.

## Decisions (confirmed)
- `_new_2` tree moves to `lib/` root. `forall-builder` goes to `lib/expressions/`.
- Delete all old structures with no `_new_2` equivalent (old ZsGeneric/ZsInstantiation, selfref +
  generic-selfref, ZsImplements, ZsModuleBody/module-builder/ModuleScope, IdProvider, containers/*).
- Keep **all** utils for now (adapted to new types).
- `zenesis-generate` is out of scope (may break; fixed later).
- Tests: port to the new API where an equivalent exists; delete the rest.

## Target layout
```
lib/
  index.ts            rewritten barrel (core, declarations, members, modules, expressions, utils)
  symbols.ts, world.ts            ← _new_2
  core/               ← _new_2/core (bases, errors, generics, owners, constraints, references)
    type-kind.ts      ← old core/type-kind.ts (drop ZsModuleKind re-export)
                        + surviving helpers from old core/types.ts (getZsType, $ZsTypeOf, ZodTupleItems)
  declarations/       ← _new_2/declarations  + node-table.ts (old declaration-node-table, retargeted)
  members/            ← _new_2/members       + node-table.ts (old member-node-table, retargeted)
  modules/            ← _new_2/modules       + import-context.ts (adapted)
  expressions/        old expressions (repointed to new core) + forall-builder.ts + type-node-table.ts
  utils/              type-tools.ts (_new_2) + old utils: describe, normalize, schema-map, schema-set,
                      type-manipulation, unions (rewritten), check/* (rewritten), validate/*
```
Deleted: `lib/_new_2/`, `lib/containers/`, `lib/generics/`, old `lib/declarations/*`, old `lib/members/*`,
old `lib/core/{misc-node,mono-type,reference,ref-kind,member-kind,declaration-kind,operators,utils,types}.ts`,
`lib/errors.ts` (errors live in `core/errors`), `_new_2/stuff.prompt.md` (move to session files or delete — ask during impl? default: delete since it's a design note already realized).

## Adaptation notes
- **expressions**: import `ZsMonoType`, `$ZsTypeDef`, `ZsMonoLike`, `AnyZodTuple` from new core;
  `ZsTypeVars` from `core/generics`. **IdProvider is kept** (`lib/core/id-provider.ts` stays alongside the
    new core); `ZsMappedKeyRef` keeps using `declarationIds`.
- **forall-builder**: `ZsStructural` → `ZsStruct`; use new `ZsTypeVar`/`getTypeArgObject`.
- **node tables**: map kinds to new classes (ZsClass, ZsInterface, ZsEnum, ZsTypeAlias, ZsValue,
  ZsGenericClass/Interface/TypeAlias, new ZsExternalImport, new ZsTypeArg, `_ZsInstantiation`;
  members ZsCall/ZsConstruct/ZsConstructor/ZsIndexer/ZsMethod/ZsProperty). Drop `ZsDeclKind.Generic`
  and `ZsMemberKind.Implements` entries (and enum members if nothing else uses them).
- **unions.ts**: rewrite in terms of new classes; `ZsGeneric` → union of the three generic decls;
  `ZsImport` = new `ZsExternalImport` | import reference; no Implements in member unions.
- **check/***: `isImport`/`isSelfref` via `symVia` + `ZsRefKind`; `isInstantiation` → `_ZsInstantiation`;
  is-type/is-member retargeted to new classes.
- **import-context**: retarget to new unions/check helpers; ids are now strings (SchemaMap already supports).
- Remove all `_new_2` path references and the old→new shim re-exports.

## Tests
- `_new_2` tests (barrels, factory-builders, modules, new-core, producer-ownership): repoint imports;
  drop legacy-vs-new comparisons in new-core.test.
- Expression tests (`test/schemas/expressions/*`, `test/expressions/*`, expressions-and-generics): repoint.
- Declaration/member/generic tests (`test/schemas/declarations|members|generics/*`,
  declarations-and-members, type-kinds, declarations.types, mix.types, schema-collections): port to
  builder API (`X.create(...).Declare(name)` under a file/DeclarationFactory/MemberFactory owner).
- Delete with no equivalent: containers.test, ownership.test/.types (IdProvider ownership),
  members/implements.test, selfref-related cases, old ZsGeneric-only cases.
- `d-helpers.ts`: `zs_member_shape_of` → `$Get_MemberShape`; `zs_type_of` unchanged.

## Validation
In `packages/zenesis-schema`: `npx tsc -p lib --noEmit`, `yarn test:types`, `yarn test`.
(Baseline couldn't be captured in plan mode — capture first during implementation.)

## Docs / memory
- README: no changes (per feedback).
- Afterwards, downvote repo memories that describe removed structures (ZsModuleBody, IdProvider ids,
  `__MEMBER_SHAPE__`, module-builder `_register`, $ZsExportableTypeDef) and store replacements.
