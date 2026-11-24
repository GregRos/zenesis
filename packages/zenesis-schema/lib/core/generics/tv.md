# Type variables

A type variable starts as a builder-like structure and is declared internally
as what is currently `ZsTypeArg`. Unlike ordinary builders, it carries its name.
Users should not declare type variables themselves.

Rename the current types:

- `TypeVar`: the declaration currently called `TypeArg`.
- `TypeVarBuilder`: the builder currently called `TypeVar`.

The public factory creates a builder:

```ts
const tv = TypeVar.create("T"); // Creates a TypeVarBuilder.
```

The builder has a protected `._Declare(owner)` method. Generic declarations and
expressions use it internally, and the owner is required.

Generic structures accept definitions containing `TypeVarBuilder` instances
and construct the corresponding `TypeVar` declarations in their constructors.
They expose those declarations to users in various ways. When using a `forall`
builder, it is also responsible for creating the `TypeVarBuilder` instances.

## Ownership and IDs

Ownership is not tracked in the usual way, but IDs are still issued.
`[REGISTER]` is called to issue an ID without mutating anything.

The type-variable ID format is `${ownerId}: <T>`. For a type declaration:

```text
file.ts: Class: <T>
```

## Function IDs

Zs functions and generic functions should have IDs. By default, the ID is
`function#n`, where `n` comes from the ID provider.

When a function is used as a method or overload, its ID is updated:

- For a non-overloaded method: `${ownerId}.${methodName}`.
- For an overload: `${previousId}#${overloadIndex}`.

```text
file.ts: Class.method
file.ts: Class.method#2
```

The expression schema node must be cloned for this to work.

### Function type-variable IDs

For a standalone function:

```text
function#100: <T>
```

For a method:

```text
file.ts: Class.method#3: <T>
```

# Clarifications
## Removing TypeVar.arg
Yes, this will remove the `TypeVar.arg` API. References to the `TypeArg` (now `TypeVar`) will only be accessible via a declared construct or expression.

## Existing code using getTypeArgObject
In the following code, the producer will need to retrieve `TypeVar` references from `parent`, which will have the declared objects.

```ts
const base = ZsMemberProvider.create(
    ({ owner, parent }: ZsProducerContext<ZsGenericClass>) =>
        producer.call(new MemberFactory(parent, owner), getTypeArgObject(vars))
)
```

## Function cloning and IDs
We won't clone functions or give them semantic IDs.

We will only assign IDs to generic functions.

They will just be `function#N`.

Semantic IDs will be a future feature.

## Ownership
`[REGISTER]` can behave arbitrarily. In this case, it will just output an ID.

##  Protected
The method will be accessed using the `X["y"]` direct invocation syntax.
