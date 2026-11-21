import type { ZsMonoLike } from "../core/mono-type.js"
import type { ZsModuleKind } from "../_new_2/modules/kinds.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass, ZsClassItem } from "../declarations/classlike/class.js"
import { ZsMemberBody } from "../declarations/classlike/class-body.js"
import {
    ClassContext,
    InterfaceContext,
    TypeAliasContext
} from "../declarations/classlike/class-builder.js"
import {
    ZsInterface,
    ZsInterfaceItem
} from "../declarations/classlike/interface.js"
import {
    ZsGenericSelfref,
    createGenericSelfref
} from "../declarations/generic-selfref.js"
import { ZsTypeSelfref, createSelfref } from "../declarations/selfref.js"
import { ZsValue, ZsValueKind } from "../declarations/value.js"
import { ZsGeneric } from "../generics/generic.js"
import { TypeVarRefsByName, getTypeArgObject } from "../generics/ref-objects.js"
import { ZsTypeVar, ZsTypeVars } from "../generics/type-var.js"
import { ZsExportable } from "../utils/unions.js"
import { ZsModuleBody } from "./module-body.js"

class ScopedFactory {
    constructor(
        protected readonly _body: ZsModuleBody<any> = new ZsModuleBody([])
    ) {}

    protected _register<Decl extends ZsExportable>(declaration: Decl): Decl {
        declaration.def.exported = false
        this._body["_all"].add(declaration)
        return declaration
    }
}

export class GenericModuleScopedFactory<
    Vars extends ZsTypeVars
> extends ScopedFactory {
    constructor(
        readonly _vars: Vars,
        body?: ZsModuleBody<any>
    ) {
        super(body)
    }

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
            this._vars.map(v =>
                v.name === name ? declarator(v as any, this._typeArgsByName) : v
            ) as any,
            this._body
        )
    }

    Interface<Name extends string, Decl extends ZsInterfaceItem>(
        name: Name,
        declarations: (
            this: InterfaceContext<
                ZsGenericSelfref<ZsGeneric<ZsInterface, Vars>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Decl>
    ) {
        const self = createGenericSelfref({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsGeneric<ZsInterface, Vars>>
        const factory = new InterfaceContext(self)
        const args = this._typeArgsByName
        const body = ZsMemberBody.create(declarations.bind(factory, args))
        const makeResult = ZsInterface.create(name, body)
        const generic = ZsGeneric.create(makeResult, this._vars)
        return this._register(generic)
    }

    Class<Name extends string, Decl extends ZsClassItem>(
        name: Name,
        declarations: (
            this: ClassContext<ZsGenericSelfref<ZsGeneric<ZsClass, Vars>>>,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Decl>
    ) {
        const self = createGenericSelfref({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsGeneric<ZsClass, Vars>>
        const factory = new ClassContext(self)
        const args = this._typeArgsByName
        const body = ZsMemberBody.create(declarations.bind(factory, args))
        const makeResult = ZsClass.create(name, body)
        const generic = ZsGeneric.create(makeResult, this._vars)
        return this._register(generic)
    }

    TypeAlias<Name extends string, T extends ZsMonoLike>(
        name: Name,
        definition: (
            this: TypeAliasContext<
                ZsGenericSelfref<ZsGeneric<ZsTypeAlias, Vars>>
            >,
            args: TypeVarRefsByName<Vars>
        ) => T
    ) {
        const self = createGenericSelfref({
            deref: () => generic,
            name: name,
            text: name,
            vars: this._vars
        }) as ZsGenericSelfref<ZsGeneric<ZsTypeAlias, Vars>>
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
        return this._register(generic)
    }
}

export class ModuleScopedFactory extends ScopedFactory {
    forall<Names extends [string, ...string[]]>(
        ...names: Names
    ): GenericModuleScopedFactory<{
        [I in keyof Names]: ZsTypeVar<Names[I], ZsMonoLike, null>
    }> {
        return new GenericModuleScopedFactory(
            names.map(name => ZsTypeVar.create(name)) as any,
            this._body
        ) as any
    }
    Interface<Name extends string, Decl extends ZsInterfaceItem>(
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
        const body = ZsMemberBody.create(
            declarations.bind(new InterfaceContext(selfref))
        )
        const result = ZsInterface.create(name, body)
        return this._register(result)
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
        const body = ZsMemberBody.create(declarations.bind(ctx))
        const result = ZsClass.create(name, body)
        return this._register(result)
    }

    TypeAlias<Name extends string, T extends ZsMonoLike>(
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
        return this._register(alias)
    }

    Const(name: string, type: ZsMonoLike) {
        return this._register(ZsValue.create(name, ZsValueKind.const, type))
    }

    Function(name: string, type: ZsMonoLike) {
        return this._register(ZsValue.create(name, ZsValueKind.function, type))
    }

    Let(name: string, type: ZsMonoLike) {
        return this._register(ZsValue.create(name, ZsValueKind.let, type))
    }

    Var(name: string, type: ZsMonoLike) {
        return this._register(ZsValue.create(name, ZsValueKind.var, type))
    }
}
export type ZsModuleScope<Decl extends ZsExportable> = (
    this: ModuleScopedFactory
) => Iterable<Decl>
