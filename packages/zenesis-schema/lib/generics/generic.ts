import { ZsModuleDeclKind } from "../core/declaration-kind"
import { ZsDeclaration, ZsStructural } from "../core/misc-node"
import { SchemaSubtypeOf } from "../core/operators"
import type { DeclarationOwners } from "../declarations/common"
import { ZsGeneralizableType } from "../utils/unions"
import { ZsInstantiated, createInstantiation } from "./made"
import { ZsTypeVars } from "./type-var"

export interface ZsGenericDef<
    Vars extends ZsTypeVars,
    Instance extends ZsGeneralizableType,
    Owner extends DeclarationOwners = DeclarationOwners
> {
    declType: ZsModuleDeclKind.Generic
    vars: Vars
    innerType: Instance
    owner: Owner
}

export class ZsGeneric<
    Instance extends ZsGeneralizableType = ZsGeneralizableType,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsDeclaration<ZsGenericDef<Vars, Instance, Owner>> {
    readonly _Instance!: Instance
    readonly name = this.def.innerType.name
    readonly vars = this.def.vars
    make(
        ...args: {
            [I in keyof Vars]: SchemaSubtypeOf<Vars[I]["def"]["extends"]>
        }
    ): ZsInstantiated<Instance> {
        return createInstantiation({
            deref: () => this.def.innerType,
            text: this.def.innerType.name,
            typeArgs: args,
            name: this.name
        })
    }

    static create<
        Owner extends DeclarationOwners,
        Instance extends ZsGeneralizableType,
        Vars extends ZsTypeVars
    >(
        owner: Owner,
        innerType: Instance,
        vars: Vars
    ): ZsGeneric<Owner, Instance, Vars> {
        return new ZsGeneric({
            declType: ZsModuleDeclKind.Generic,
            owner,
            innerType,
            vars
        })
    }
}
