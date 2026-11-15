I want to make a major change to how declarations work.

To define a class, instead a user would write:
```typescript
this.class(function*() {
    yield this.property(z.string()).Declare("name")
}).Declare("MyType")
```
We separate: 
1. the structure of the entity
2. The declaration of the entity

The structure node does keep track of the encoded TS type but it can't be used as a type itself, cannot be part of a container, etc. The structure node is immutable and can be transformed. 

We use a few types here. _DeclType<Name, Structure> is a ZodType schema based on the structure. It has a name and a stable identity. A lot of things like ZsImplements should be rephrased to use _DeclType and not the structure, since they want a declared element.

_DeclGeneric<Name, Structure> is similar just for generic types. It has the make method which is missing from ZsGeneric itself. 

_DeclMember<Name, Structure> is for members. 

_DeclValue<Name, Structure> is for values.

References should also use a _Decl thing. An external import though is itself already a _DeclType since it has no structure aspect.

# simplifying constraints and annotations
When there is a constraint or annotation that wants say all possible members, make use of a type called:

1. `$ZsStructureOf<ZsTypeString>` -- this is when structures are okay when not declared
2. `$ZsDeclOf<Name, ZsTypeString>`
2. `$ZsTypeDeclOf<Name, ZsTypeString, TsType>` - when the type is needed for abstraction

This will hide some type information from the callee.  in the code use a function such as getAssertedDeclaration(thing) to assert that into the full structure using a lookup in one of the tables. This gives a more fully specified type but some parts are still left obscured. Assertions should be used liberaly here.

When a Structure is created, it can be given an optional owner argument. The owner is used when the `Declare` method is called.  The `Declare` method should accept a 2nd owner parameter.

We don't track the ownership in the type. If there is no owner and declare is called without an owner, an error is thrown.

`owner` should be a data field of type `Registery` which means it has a `.register(x)` method that returns a stable ID. added to the defs of all structures.

`Declare` uses the owner's `.register(x)` function, which returns a stable ID (use the incrementing generator here)
