import type { ZsMonoLike } from "../../core/mono-type.js"
import type { EnumLike } from "../../core/types.js"
import { ZsTypeVar } from "../../generics/type-var.js"
import {
    OriginContextTracker,
    type ZsOwnedDeclaration,
    type ZsOwner
} from "../core/owner.js"
import type { ZsTypeSelfref, ZsGenericSelfref } from "../core/struct.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass } from "../declarations/classlike/class.js"
import { ZsInterface } from "../declarations/classlike/interface.js"
import {
    ClassContext,
    InterfaceContext,
    TypeAliasContext
} from "../declarations/classlike/class-builder.js"
import { ZsEnum } from "../declarations/enum.js"
import { ZsValue, ZsValueKind } from "../declarations/value.js"
import { ZsGeneric } from "../generics/generic.js"
import {
    createTypeVars,
    replaceTypeVar,
    typeArgsByName,
    type TypeVarRefsByName,
    type ZsTypeVars
} from "../generics/type-vars.js"
import type {
    ZsClassMember,
    ZsInterfaceMember
} from "../members/member-body.js"
import { ZsModuleBody } from "./module-body.js"

export class ScopedFactory implements ZsOwner {
    constructor(protected readonly _body: ZsOwner = new ZsModuleBody([])) {}

    _register(declaration: ZsOwnedDeclaration) {
        this._body._register(declaration)
    }

    protected _create<Result>(create: () => Result): Result {
        return OriginContextTracker.run(this._body, create)
    }
}

export class ModuleScopedFactory extends ScopedFactory {
    forall<const Names extends readonly [string, ...string[]]>(
        ...names: Names
    ) {
        return new GenericModuleScopedFactory(createTypeVars(names), this._body)
    }

    class<Member extends ZsClassMember>(
        declarations: (
            this: ClassContext<ZsTypeSelfref<ZsClass>>
        ) => Iterable<Member>
    ) {
        return this._create(() => ZsClass.fromScope(declarations))
    }

    interface<Member extends ZsInterfaceMember>(
        declarations: (
            this: InterfaceContext<ZsTypeSelfref<ZsInterface>>
        ) => Iterable<Member>
    ) {
        return this._create(() => ZsInterface.fromScope(declarations))
    }

    typeAlias<Type extends ZsMonoLike>(
        definition:
            | Type
            | ((this: TypeAliasContext<ZsTypeSelfref<ZsTypeAlias>>) => Type)
    ) {
        return this._create(() => ZsTypeAlias.create(definition))
    }

    enum<const Enum extends EnumLike>(definition: Enum) {
        return this._create(() => ZsEnum.create(definition))
    }

    const<Type extends ZsMonoLike>(annotation: Type) {
        return this._create(() => ZsValue.create(ZsValueKind.const, annotation))
    }

    let<Type extends ZsMonoLike>(annotation: Type) {
        return this._create(() => ZsValue.create(ZsValueKind.let, annotation))
    }

    var<Type extends ZsMonoLike>(annotation: Type) {
        return this._create(() => ZsValue.create(ZsValueKind.var, annotation))
    }

    function<Type extends ZsMonoLike>(annotation: Type) {
        return this._create(() =>
            ZsValue.create(ZsValueKind.function, annotation)
        )
    }
}

export class GenericModuleScopedFactory<
    Vars extends ZsTypeVars
> extends ScopedFactory {
    readonly vars: Readonly<Vars>

    constructor(vars: Vars, body?: ZsOwner) {
        super(body)
        this.vars = Object.freeze([...vars]) as Readonly<Vars>
    }

    where<Name extends Vars[number]["name"], NewVar extends ZsTypeVar<Name>>(
        name: Name,
        declarator: (
            variable: Extract<Vars[number], { name: Name }>,
            others: TypeVarRefsByName<Vars>
        ) => NewVar
    ) {
        return new GenericModuleScopedFactory(
            replaceTypeVar(this.vars, name, declarator),
            this._body
        )
    }

    class<Member extends ZsClassMember>(
        declarations: (
            this: ClassContext<
                ZsGenericSelfref<ZsGeneric<ZsClass, Readonly<Vars>>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        type Self = ZsGenericSelfref<ZsGeneric<ZsClass, Readonly<Vars>>>
        const args = typeArgsByName(this.vars)
        return this._create(() =>
            ZsGeneric.create(
                ZsClass.fromScope(function (this: ClassContext<Self>) {
                    return declarations.call(this, args)
                }),
                this.vars
            )
        )
    }

    interface<Member extends ZsInterfaceMember>(
        declarations: (
            this: InterfaceContext<
                ZsGenericSelfref<ZsGeneric<ZsInterface, Readonly<Vars>>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        type Self = ZsGenericSelfref<ZsGeneric<ZsInterface, Readonly<Vars>>>
        const args = typeArgsByName(this.vars)
        return this._create(() =>
            ZsGeneric.create(
                ZsInterface.fromScope(function (this: InterfaceContext<Self>) {
                    return declarations.call(this, args)
                }),
                this.vars
            )
        )
    }

    typeAlias<Type extends ZsMonoLike>(
        definition: (
            this: TypeAliasContext<
                ZsGenericSelfref<ZsGeneric<ZsTypeAlias, Readonly<Vars>>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => Type
    ) {
        type Self = ZsGenericSelfref<ZsGeneric<ZsTypeAlias, Readonly<Vars>>>
        const args = typeArgsByName(this.vars)
        return this._create(() =>
            ZsGeneric.create(
                ZsTypeAlias.create(function (this: TypeAliasContext<Self>) {
                    return definition.call(this, args)
                }),
                this.vars
            )
        )
    }
}
