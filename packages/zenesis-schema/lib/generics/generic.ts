import { ZsDeclKind } from "../core/declaration-kind.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsDeclaration, ZsStructural } from "../core/misc-node.js"
import { SchemaSubtypeOf } from "../core/operators.js"
import { ZsGeneralizableType } from "../utils/unions.js"
import { ZsInstantiated, createInstantiation } from "./made.js"
import { ZsTypeVars } from "./type-var.js"
import type { ZsDeclarationDef } from "../declarations/common.js"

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
