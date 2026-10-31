import type { ZsModuleKind } from "../core/type-kind"
import { SchemaOf as ZodTypeAny } from "../core/types"
import { ZsTypeAlias } from "../declarations/alias"
import { ZsClass, ZsClassItem } from "../declarations/classlike/class"
import { ZsClassBody } from "../declarations/classlike/class-body"
import {
    ClassContext,
    InterfaceContext,
    TypeAliasContext
} from "../declarations/classlike/class-builder"
import {
    ZsInterface,
    ZsInterfaceItem
} from "../declarations/classlike/interface"
import type { DeclarationOwners } from "../declarations/common"
import {
    ZsGenericSelfref,
    createGenericSelfref
} from "../declarations/generic-selfref"
import { ZsTypeSelfref, createSelfref } from "../declarations/selfref"
import { ZsValue, ZsValueKind } from "../declarations/value"
import { ZsGeneric } from "../generics/generic"
import { TypeVarRefsByName, getTypeArgObject } from "../generics/ref-objects"
import { ZsTypeVar, ZsTypeVars } from "../generics/type-var"
import { ZsExportable } from "../utils/unions"

export class GenericModuleScopedFactory<Vars extends ZsTypeVars> {
    constructor(
        readonly owner: DeclarationOwners,
        readonly _vars: Vars
    ) {}

    private get _typeArgsByName() {
        return getTypeArgObject(this._vars)
    }

    where<Name extends Vars[number]["name"], NewVar extends ZsTypeVar<Name>>(
        name: Name,
        declarator: (
            cur: Extract<Vars[number], { name: Name }>,
            others: TypeVarRefsByName<Vars>
        ) => NewVar
    ): GenericModuleScopedFactory<{
        [I in keyof Vars]: Vars[I]["name"] extends Name ? NewVar : Vars[I]
    }> {
        return new GenericModuleScopedFactory(
            this.owner,
            this._vars.map(v =>
                v.name === name ? declarator(v as any, this._typeArgsByName) : v
            ) as any
        )
    }

    Interface<Name extends string, Decl extends ZsInterfaceItem>(
        name: Name,
        declarations: (
            this: InterfaceContext<ZsGenericSelfref<ZsInterface, Vars>>,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Decl>
    ) {
        const self = createGenericSelfref<ZsInterface, Vars>({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsInterface, Vars>
        const factory = new InterfaceContext(self)
        const args = this._typeArgsByName
        const body = ZsClassBody.create(declarations.bind(factory, args), self)
        const makeResult = ZsInterface.create(this.owner, name, body)
        const generic = ZsGeneric.create(makeResult, this._vars)
        return generic
    }

    Class<Name extends string, Decl extends ZsClassItem>(
        name: Name,
        declarations: (
            this: ClassContext<ZsGenericSelfref<ZsClass, Vars>>,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Decl>
    ) {
        const self = createGenericSelfref({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsClass, Vars>
        const factory = new ClassContext(self)
        const args = this._typeArgsByName
        const body = ZsClassBody.create(declarations.bind(factory, args), self)
        const makeResult = ZsClass.create(name, body)
        const generic = ZsGeneric.create(makeResult, this._vars)
        return generic
    }

    TypeAlias<Name extends string, T extends ZodTypeAny>(
        name: Name,
        definition: (
            this: { self: ZsGenericSelfref<ZsTypeAlias, Vars> },
            args: TypeVarRefsByName<Vars>
        ) => T
    ) {
        const self = createGenericSelfref({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsTypeAlias, Vars>
        const args = this._typeArgsByName
        const typeAlias = ZsTypeAlias.create(
            name,
            definition.bind(
                {
                    self
                },
                args
            )
        )
        const generic = ZsGeneric.create(typeAlias, this._vars)
        return generic
    }
}

export class ModuleScopedFactory {
    constructor(private owner: DeclarationOwners) {}
    forall<Names extends [string, ...string[]]>(
        ...names: Names
    ): GenericModuleScopedFactory<{
        [I in keyof Names]: ZsTypeVar<Names[I], ZodTypeAny, null>
    }> {
        return new GenericModuleScopedFactory(
            this.owner,
            names.map(name => ZsTypeVar.create(name)) as any
        ) as any
    }
    Interface<Name extends string, Decl extends ZsClassItem>(
        name: Name,
        declarations: (
            this: InterfaceContext<ZsTypeSelfref<ZsInterface>>
        ) => Iterable<Decl>
    ) {
        const selfref = createSelfref({
            deref: () => result,
            name: name,
            text: name
        }) as ZsTypeSelfref<ZsInterface>
        const body = ZsClassBody.create(
            declarations.bind(new InterfaceContext(selfref)),
            selfref
        )
        const result = ZsInterface.create(this.owner, name, body)
        return result
    }

    Class<Name extends string, Decl extends ZsClassItem>(
        name: Name,
        declarations: (
            this: ClassContext<ZsTypeSelfref<ZsClass>>
        ) => Iterable<Decl>
    ) {
        const selfref = createSelfref({
            deref: () => result,
            name: name,
            text: name
        }) as ZsTypeSelfref<ZsClass>
        const ctx = new ClassContext(selfref)
        const body = ZsClassBody.create(declarations.bind(ctx), selfref)
        const result = ZsClass.create(this.owner, name, body)
        return result
    }

    TypeAlias<Name extends string, T extends ZodTypeAny>(
        name: Name,
        type: T | ((this: TypeAliasContext<ZsTypeSelfref<ZsTypeAlias>>) => T)
    ) {
        const result = typeof type === "function" ? type : () => type
        const selfref = createSelfref({
            deref: () => alias,
            name: name,
            text: name
        }) as ZsTypeSelfref<ZsTypeAlias>
        const ctx = new TypeAliasContext(selfref)
        const alias = ZsTypeAlias.create(name, result.bind(ctx))
        return alias
    }

    Const(name: string, type: ZodTypeAny) {
        return ZsValue.create(this.owner, name, ZsValueKind.const, type)
    }

    Function(name: string, type: ZodTypeAny) {
        return ZsValue.create(this.owner, name, ZsValueKind.function, type)
    }

    Let(name: string, type: ZodTypeAny) {
        return ZsValue.create(this.owner, name, ZsValueKind.let, type)
    }

    Var(name: string, type: ZodTypeAny) {
        return ZsValue.create(this.owner, name, ZsValueKind.var, type)
    }
}
export type ZsModuleScope<Decl extends ZsExportable> = (
    this: ModuleScopedFactory
) => Iterable<Decl>
