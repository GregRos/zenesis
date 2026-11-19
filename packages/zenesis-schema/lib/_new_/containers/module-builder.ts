import type { ZsMonoLike } from "../../core/mono-type.js"
import type { EnumLike } from "../../core/types.js"
import { ZsTypeVar } from "../../generics/type-var.js"
import { type ZsOwnedDeclaration, type ZsOwner } from "../core/owner.js"
import type { ZsTypeSelfref, ZsGenericSelfref } from "../core/struct.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass } from "../declarations/classlike/class.js"
import { ZsGenericClass } from "../declarations/classlike/generic-class.js"
import { ZsInterface } from "../declarations/classlike/interface.js"
import { ZsGenericInterface } from "../declarations/classlike/generic-interface.js"
import { ZsGenericTypeAlias } from "../declarations/generic-alias.js"
import {
    ClassContext,
    InterfaceContext,
    TypeAliasContext
} from "../declarations/classlike/class-builder.js"
import { ZsEnum } from "../declarations/enum.js"
import { ZsValue, ZsValueKind } from "../declarations/value.js"
import {
    createTypeVars,
    replaceTypeVar,
    type TypeVarRefsByName,
    type ZsTypeVars
} from "../generics/type-vars.js"
import type {
    ZsClassMember,
    ZsInterfaceMember,
    ZsMemberBodyLike
} from "../members/member-body.js"
import { ZsModuleBody } from "./module-body.js"

export class ScopedFactory implements ZsOwner {
    constructor(protected readonly _body: ZsOwner = new ZsModuleBody([])) {}

    _register(declaration: ZsOwnedDeclaration) {
        this._body._register(declaration)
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
        return ZsClass.fromScope(declarations)
    }

    interface<Member extends ZsInterfaceMember>(
        declarations: (
            this: InterfaceContext<ZsTypeSelfref<ZsInterface>>
        ) => Iterable<Member>
    ) {
        return ZsInterface.fromScope(declarations)
    }

    typeAlias<Type extends ZsMonoLike>(
        definition:
            | Type
            | ((this: TypeAliasContext<ZsTypeSelfref<ZsTypeAlias>>) => Type)
    ) {
        return ZsTypeAlias.create(definition)
    }

    enum<const Enum extends EnumLike>(definition: Enum) {
        return ZsEnum.create(definition)
    }

    const<Type extends ZsMonoLike>(annotation: Type) {
        return ZsValue.create(ZsValueKind.const, annotation)
    }

    let<Type extends ZsMonoLike>(annotation: Type) {
        return ZsValue.create(ZsValueKind.let, annotation)
    }

    var<Type extends ZsMonoLike>(annotation: Type) {
        return ZsValue.create(ZsValueKind.var, annotation)
    }

    function<Type extends ZsMonoLike>(annotation: Type) {
        return ZsValue.create(ZsValueKind.function, annotation)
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
                ZsGenericSelfref<
                    ZsGenericClass<
                        ZsMemberBodyLike<ZsClassMember>,
                        Readonly<Vars>
                    >
                >
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        return ZsGenericClass.fromScope(this.vars, declarations)
    }

    interface<Member extends ZsInterfaceMember>(
        declarations: (
            this: InterfaceContext<
                ZsGenericSelfref<
                    ZsGenericInterface<
                        ZsMemberBodyLike<ZsInterfaceMember>,
                        Readonly<Vars>
                    >
                >
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        return ZsGenericInterface.fromScope(this.vars, declarations)
    }

    typeAlias<Type extends ZsMonoLike>(
        definition: (
            this: TypeAliasContext<
                ZsGenericSelfref<ZsGenericTypeAlias<ZsMonoLike, Readonly<Vars>>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => Type
    ) {
        return ZsGenericTypeAlias.create<Type, Readonly<Vars>>(
            this.vars,
            definition
        )
    }
}
