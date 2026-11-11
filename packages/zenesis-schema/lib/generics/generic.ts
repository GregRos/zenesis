import { ZsDeclKind } from "../core/declaration-kind"
import { declarationIds } from "../core/id-provider"
import { ZsDeclaration, ZsStructural } from "../core/misc-node"
import { SchemaSubtypeOf } from "../core/operators"
import { ZsGeneralizableType } from "../utils/unions"
import { ZsInstantiated, createInstantiation } from "./made"
import { ZsTypeVars } from "./type-var"
import type { ZsDeclarationDef } from "../declarations/common"

export interface ZsGenericDef<
    Vars extends ZsTypeVars,
    Instance extends ZsGeneralizableType
> extends ZsDeclarationDef {
    type: ZsDeclKind.Generic
    vars: Vars
    innerType: Instance
}

export class ZsGeneric<
    Instance extends ZsGeneralizableType = ZsGeneralizableType,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsDeclaration<ZsGenericDef<Vars, Instance>> {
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
        Instance extends ZsGeneralizableType,
        Vars extends ZsTypeVars
    >(innerType: Instance, vars: Vars): ZsGeneric<Instance, Vars> {
        return new ZsGeneric({
            id: declarationIds.next(),
            type: ZsDeclKind.Generic,
            innerType,
            vars
        })
    }
}
