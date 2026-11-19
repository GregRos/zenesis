I want to make a major change to how declarations work. This is a change to all code. No need to create legacy/compatibility declarations.

To define a class, instead a user would write:

```typescript
this.class(function* () {
    yield this.property(zs.string()).Declare("name")
}).Declare("MyType")
```

For unnamed things, like indexers, `Declare()` is called instead.

We separate:

1. the structure of the entity
2. The declaration of the entity

The structure node does keep track of the encoded TS type but it can't be used as a type itself, cannot be part of a container, etc. The structure node is immutable and can be transformed.

```ts
interface ZsDeclDef {
    zsType: "declaration"
    inner: ZsStructure
}
```

Declaration nodes always have the `zsType: "declaration"`, with the `zsType` of the inner node giving more information.

They are quite different though, with each type of declaration having its own class.

```ts
class ZsDeclareType<Name, Struct> extends ZsMonoType {

}
class ZsDeclareMember<Shape, Struct> {

}// JeKeeps track of the member's shape, which can include name
class ZsDeclareGeneric<Name, Structure> {
Declared
    make(...): ...
}

class ZsDeclareValue<Name, Struct> {
Declared
}
```

Note that:

1. `ZsClass` and similar are not schemas
2. `ZsGenericClass`, `ZsGenericInterface`, and `ZsGenericTypeAlias` do not have the `make` method, only `ZsDeclareGeneric` has it.
3. Remove the concrete `ZsGeneric` wrapper, but keep `ZsDeclareGeneric`. Each specialized generic structure owns its definition and variables directly. Duplication with the ordinary structures is acceptable.
4. Ordinary structures always declare ordinary types and receive ordinary schema selfrefs. Specialized generic structures always declare generics and receive generic selfrefs.

# Inheritance

We want to add some inheritance structure to the new non-schema structures. Add type parameters as appropriate.

```ts
abstract class ZsStruct {
    def: ZsDef
}

abstract class ZsStructType extends ZsStruct {
    Declare<Name extends string>(name: Name): ZsDeclareType<Name, this>
}Declared

abstract class ZsStructNamedMember extends ZsStructMember {
re<Name extends string>(name: Name): ...
}

abstract class ZsStructMember extends ZsStruct {
Unnamed
   }
Dec;arlare(): ...
abstract class ZsStructGeneric extends ZsStruct {
    Declare<Name extends string>(name: Name): ...
}

abstract class ZsStructValue extends ZsStruct {
    Declare<Name extends string>(name: Name): ...
}
```

# When generator bodies are evaluated

Generator bodies should be evaluated on a `DeclType` and not a structure.
`ZsMemberBody` is part of a structure like `ZsClass` which is not a schema. But the selfref has to be a schema to work to allow for recursive types.

The change to allow this involves changing how `ZsMemberBody` works. Instead of having a cached `Iterable<T>`, it should instead have a `TSelf => Iterable<ZsMember>` where `TSelf` is arbitrary.

This is reflected in the type of the `declarations` function.

In practice, this type will be either `ZsDeclareGeneric` or `ZsDeclareType`.

A factory method called `create` should exist, and two specialized `createType` and `createGeneric`.

Selfref types should be simplified so that they accept the struct type but return the modified declared type. E.g.

```ts
type ZsTypeSelfref<T extends ZsStructType> =
    ZsDeclareType<any, T> & {...}
```

```ts
ZsMemberBody.createType(function* (selfref) {
    yield ZsMethod.create(selfref).Declare("abc")
})
ZsMemberBody.createGeneric(function* (selfref) {
    yield ZsMethod.create(selfref).Declare("abc")
})
```

## Contexta and bindings and owners

The `ZsMemberBody` does not bind any thing to a `this` parameter.

Right now, binding happens inside the `ModuleFactory`, which creates the selfref and the appropriate `ClassContext` etc.

We want to retain the current genertor signature, with the `this` binding, but the binding needs to happen upon `Declare`.

The owner attaches only on `Declare`. Structures and their immutable transformations do not capture or store an owner. `Declare` uses an explicit owner when supplied, otherwise the ambient owner active at that call, and errors if neither exists. 

We can track the active owner using `unctx` (defaulting to async hooks when in node). We need to make sure that the owner is tracked across iterator boundaries, which is achieved using something like #file:./origin-tracker.ts.

Now using the origin tracker, we can get the owner object and use it to construct a selfref inside `Declare` inside the `StructGeneric` and `StructType` versions.
The owner binding SHOULD happen inside `ZsMemberBody` and `ZsModuleBody` etc.

# Suggested approach

Build the alternative object structure separately.
ecuase of the major changes to the codeabsase, this should be done by constructing parallel definitions. Finish the construction and don't write any tests yet.
In a `_new_/` folder:

### Basics

Introduce abstract hierarchy for `ZsStruct`
Introduce new `ZsDeclare*` helper types
Create the origin/owner tracker

### Members

Create new member structures like `ZsMethod`
Create new `ZsMemberBody` with owner tracking

### Types

Create `ZsClass` etc with new behavior
Create `ZsGenericClass`, `ZsGenericInterface`, and `ZsGenericTypeAlias` with new behavior, retaining `ZsDeclareGeneric`

### Module

Create new ModuleScopeFactory
Create new ZsModuleBody etc
Integrated owner tracki

1. Introduce new `ZsDeclare*` types.
2. Introduce the new type hierarchy for structures and declarations
3. Create the origin/owner tracker.

4. Members:ative behavior 3. Create new the member structures and signatures 4. Create factnew ory co structures for `ZsMethod` `ZsProperty` etc 4. Create declaration type `
5. Type:s for members 5. Create ZsClass and ZsInterface and ZsTypeAlias with different behavior 6. Create ZsGenericts with the different behavior
6. Create new ModuleSco 7. Create declaration typespedFactory
7. Create new ZsModuleBody
