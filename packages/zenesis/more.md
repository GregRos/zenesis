

# New type code enum structures

The new stuff distinguishes between:

1. All structures
2. All declarations

# simplifying constraints and annotations

When there is a constraint or annotation that wants say all possible members, make use of a type called:

1. `$ZsStructureOf<ZsTypeString>` -- this is when structures are okay when not declared
2. `$ZsDeclOf<ZsTypeString>` -- this should support any declaration `zsType`.
3. `$ZsTypeDeclOf<ZsTypeString, TsType>` - when the type is needed for abstraction
4. `$ZsGenericDeclOf<Vars, ZsTypeString, TsType>` - The main type is `ZsGeneric` so `ZsTypeString` matches the innerType zsType, like Class.

```ts
type $ZsTypeOf<Kind> = {
  def: {
    zsType: Kind
  }
}
type _$ZsDeclInnerTypeOf<Kind extends
type $ZsTypeDeclOf<Kind extends ZsDeclKind, TsType> = ZsMonoLike<TsType> & {
    def: {
        zsType: ZsDeclKind.Declaration,
        inner: $ZsTypeOf<Kind>
    }
}
type $ZsMemberDeclOf<Kind extends ZsMemberKind, Shape> = {
    __MEMBER_SHAPE__: Shape,
    def: {
        zsType: ZsMemberKind.Member,
        inner: $ZsStructureOf<Kind>
    }
}
type $Zsujk
```

This will hide some type information from the callee. in the code use a function such as `getFulfilledType(thing)` to assert that into the full structure using a lookup in one of the tables. This gives a more fully specified type but some parts are still left obscured. Assertions should be used liberaly here.

When a Structure is created, it can be given an optional owner argument. The owner is used when the `Declare` method is called. The `Declare` method should accept a 2nd owner parameter.

We don't track the ownership in the type. If there is no owner and declare is called without an owner, an error is thrown.

`owner` should be a data field of type `Registery` which means it has a `.register(x)` method that returns a stable ID. added to the defs of all structures.

`Declare` uses the owner's `.register(x)` function, which returns a stable ID (use the incrementing generator here)

In spite of this, there should still be distinct declaration nodes.

These nodes should have dedicated `zsType` values. and the inner node should be accessible via `inner`, so that all declarations should be abstracted over.



```
ZsDeclKind.Type = "zs_decl_type",
ZsDeclKind.Generic = "zs_decl_generic",
ZsDeclKind.Member = "zs_decl_member",
ZsDeclKind.Value = "zs_decl_value"
```
