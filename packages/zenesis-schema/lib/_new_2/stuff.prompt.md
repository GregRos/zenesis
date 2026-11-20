We want to make the following changes.

When one uses `ZsThing.create` one should get a Builder object and not the full entity. For example, `ZsClass.create` returns `ClassBuilder`.

This should track the properties of the object as they are being composed and finally emit the declaration when `.Declare` is called.

To see how this should work, consider the current code in `_new_2`.

# Owner

When `.Declare` is called on an entity, it is registered to its owner and it receives an ID from that owner.

The owner comes from:

1. An override passed to `Declare`
2. Set when the `Builder` is created
3. Received from the `OriginTracker`

If none of these exist, an error is thrown.

When an entity is created using a constructor, it receives the owner via its definition object.

The Owner of a member is the `ZsMemberProvider`. The Owner of a class is a `ZsModuleProvider`.

# Generics

Generics will use the pattern with `ZsGeneric<Instance, Vars>`, so for example, `ZsGeneric<ZsClass, Vars>`.

Type builders like `ClassBuilder` should have a `Vars` argument with type vars. It can be empty `[]`. If empty, the ClassBuilder emits a regular ZsClass. Otherwise, it emits a ZsGeneric structure.

```ts
this.forall("A")
    .where(A => A.extends(z.string())
    .class(function*({A}) {
        yield this.property(A).Declare("something")
    })
    .Declare("xyz")
```

`ZsGeneric<ZsClass<As emitted ordinarily>>`

To produce this `ZsClass`, a trick is used. It's created with the constructor and is passed a `dummyOwner` that has an empty `REGISTER` method that always returns a special value `"NOT_A_TYPE"`

Later this id can be used to detect if the wonky class object got in a weird place.

Note that only the ZsGeneric is registered wit hthe
