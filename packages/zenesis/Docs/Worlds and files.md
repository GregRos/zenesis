The root of any Zenesis project is a World. This World includes all source files, as well as references to external modules.

You need to create a World to get started. 

```ts
import {zs} from "zensesis"
const world = zs.world("my-world")
```
## Create a file
Worlds contain *files*. These are the actual TypeScript source files that will be emitted. To define one, use the `file` factory.

```ts
import {zs} from "zenesis"
const file = world.file(function*() {
	// Contents
}).Declare("something.ts")
```

The body `() => []` just makes the file empty.

Note the `.Declare` at the end there. It's the most important part. The `world.file` part just creates a kind of structure. Invoking `.Declare` registers that structure with the world and makes sure it's emitted.

Also note the generator. That's how zenesis represents the file's body and how it limits the scopes of types and other stuff. We'll see how it works soon.

**Without `.Declare`, the `world.file` invocation doesn't do anything.**

Anyway, let's zoom into files.

## File modules
Zenesis is purely about type declarations, not executable code, so each Zenesis `file` is a collection of type declarations.

You can declare interfaces, classes, or type aliases. Everything you can declare is available through the `this` parameter in the generator.

For example, we can use `this.typeAlias` to declare a type alias and set it to something.

```ts
// input.z.ts
import {zs} from "zenesis"
const file = world.file(function*() {
	yield this.typeAlias(zs.string()).Declare("MyString")
}).Declare("something.ts")
```

`zs.string()` just returns `z.string()`. Most of the expressions in `zenesis` are built using `zod` schemas. 

Notice the `.Declare` part at the end. Once again, that invocation is doing all the work. Everything before it just describes how that type alias is going to look like -- the `.Declare` call makes it part of the emitted source.

The `yield` part is also important. If you don't yield the decleration, it won't be accessible by other `files`, and it won't be exported in the output source code.

All that translates to the following code:

```ts
// output.d.ts
export declare type MyString = string
```

TypeScript object type literals can contain call signatures and other stuff, like this:

```ts
export type X = {
	(): number
}
```

Those don't really exist in `zod` and `zenesis` hasn't implemented them yet, so for now you can only use simple objects in type aliases. You can still do fancier stuff with interfaces.
## Type checking
Zenesis aims to provide type checking. Even when you're trying to produce dynamic code, `zenesis` aims to check that code to the best of its ability.

`zenesis` uses Zod's type inference mechanism, so that the `typeAlias` declared above infers to `string`. You can see that using `Zod`'s `output` operator:

```ts
const x = this.typeAlias(zs.string()).Declare("MyString")
let x: output<typeof x> // gives `string`
```


# Class structures
You define classes and interfaces similarly, except that each class or interface creates another nested scope.

In this scope, you declare members. Stuff like properties, constructors, call signatures, and so on. Once again, everything you can declare is available via `this`.

```ts
// input.z.ts
this.interface(function*() {
	yield this.property(zs.number()).Declare("id")
}).Declare("MyInterface")

/// output.d.ts
export declare interface MyInterface {
	id: number
}
```

`yield` here doesn't
### Methods
You can also declare methods, which are like properties but have function bodies. 

```ts
yield this.method(
	zs.function(zs.string()).returns(zs.number())
).Declare("myMethod")
/// output.d.ts
export declare interface MyInterface {
	myMethod(arg1: string): number()
}
```

## inheritance
You can make your interface extend another interface using `extends`...

Except we don't have a 2nd interface to extend. Well, let's make one.

To do that, we just use the same API and make sure to call `.Declare`, and store the result in a variable:

```ts
const iface1 = this.interface(function*() {
	yield this.property(z.string()).Declare("name")
}).Declare("Interface1")

const iface2 = this.interface(function*() {
	yield this.property(z.number()).Declare("id")
}).extends(iface1).Declare("Interface2")
```
## Imports
There are two kinds of imports in zenesis:

1. Imports between different output files
2. Imports from outer space

Zenesis can't read TypeScript yet, so imports from packages or files outside the `World` are always untyped, like a higher-order version of `any`. 

```ts
const extModule = world.external("my-package")
const extImport = extModule.import("myThing")

world.file(function*() {
	yield this.interface(() => []).extends(extImport).Declare("MyInterface")
})

// z.ts
import {myThing} from "my-package"
export intrface MyInterface extends myThing {

}
```

On the other hand, imports between files are a different story.

```ts
const file1 = world.file(function*() {
	yield this.typeAlias(zs.string()).Declare("MyString")
}).Declare("file1.ts)
const file2 = world.file(function*() {
	yield this.typeAlias(file1.MyString).Declare("MyOtherString")
}).Declare("file2.ts")

// file1.d.ts
export type MyString = string

// file2.d.ts
import {MyString} from "./file1.js"

export type MyOtherString = MyString
```

Cool, right?

This is validated in two ways.

If you get the name wrong and write `file1.Mystring`, you will get a compilation error. But if you ignore that error, you'll also get a runtime error.

## Generics
Zenesis supports generics, but JavaScript doesn't really have the right syntax for it. So it instead uses keywords from other programming languages, like Haskell and C#.

You start a generic type definition using `this` and `forall`. `forall` defines the order and names of your type parameters, while `where` lets you set defaults and constraints.

```ts
const file1 = world.file(function*() {
	this.forall("T", "S")
		.where(
			"T", 
			T => T.extends(
				zs.string()
			)
		)
		.class(() => [])
		.Declare("MyClass")
}).Declare("file.ts")

//
class MyClass<T extends string, S> {}
```

Some in common with most Zenesis structures, once you declare the generic signature of `<T extends string, S>` you can reuse it to create a bunch of types.

This works because a type is only created when `Declare` is called.

```ts
const myTypeVars = 
	this.forall("T", "S")
	.where(
		"T", 
		T => T.extends(
			zs.string()
		)
	)
myTypeVars.class(function*() {
	
}).Declare("Stuff")

myTypeVars.interface(function*() {

}).Declare("OtherStuff)


```

What you get is a structure that describes those type parameters. You can reuse it to declare a bunch of types using them.

```ts
myTypeVars.class(function*(args) {
	
})
```




Once again, you can define a bunch of things here, all using `this`. 


That's because a file is a type of *decleration*. It's specific part of the emitted source, and it has a name. 
Zenesis groups schemas into two kinds:

1. Expressions
2. Declarations

A declaration refers to a specific, often named entity in a file, class, or other entity. Type aliases are declarations, as are classes and functions. Expressions 

There is a second way, though. Zenesis exports its schemas directly via `zenesis/schemas`. You can import the `ZsTypeAlias` schema and create an instance of



Zenesis differentiates between declared objects, which are added to owners


A file in zenesis translates to a TypeScript source file in the emitted code. To define one, use the `file` factory 

Zenesis emits codes organized into individual files. 

Eac 