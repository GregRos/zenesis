Fix #file:./decl-change.prompt.md some of the code broke.







I want to get rid of ZsGeneric and the declaration.

Instead, have ZsGenericClass, ZsGenericInterface, ZsGenericTypeAlias. 

This solves the selfref type problem and the changing result of `Declare`.

It will involve some duplication between `ZsClass` and `ZsGenericClass` but let's just do that.

Also, the owner attaches only on Declare.

I want to change how binding works.

A problem is the separation between a generic and non-generic self. We can do that by using subclasses of `ZsMemberBody`

First define `ZsMemberBody<Members, Self>`

Next define `ZsGenericMemberBody<Members, Vars>`  subclass

And `ZsTypeMemberBody<Members>` subclass

Give `ZsClass` etc a subclass of this as a type arg

`ZsClass<Parent, Body extends ZsMemberBody>`

Actually `ZsGeneric` should work differently. Instead of it, there should be 

`ZsGenericClass`, `ZsGenericInterface` and `ZsGenericAlias`.



Inside the body of the declaration, 

`ZsGenericMemberBody` and `ZsTypeMemberBody`




ZsStruct does not receiver an owner. Owners only get involved when `Declare` is called.

ZsStructType does not need Def or Shape or even Type. 

Bind does not happen in a `_bind` method. Instead, it happens to `ZsMembersBody` as part of `Declare`.

`Declare` should be defined `ZsClass`, `ZsInterface`, `ZsTypeAlias`, etc seperately since the process is different. 
,
` _createDeclaredType

Create a declare function `declareMemberBodyType` that will be shared by `ZsInterface` and `ZsClass`.

