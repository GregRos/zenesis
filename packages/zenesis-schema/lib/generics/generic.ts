import { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsDeclaration, ZsStructural } from "../core/misc-node.js"
import { $SchemaSubtypeOf } from "../core/operators.js"
import { ZsGeneralizableType } from "../utils/unions.js"
import { ZsTypeVars } from "./type-var.js"
import type { ZsDeclarationDef } from "../declarations/common.js"
import { ZsInstantiation } from "./instantiation.js"

export interface ZsGenericDef<
    Vars extends ZsTypeVars,
    Instance extends ZsGeneralizableType
> extends ZsDeclarationDef {
    zsType: ZsDeclKind.Generic
    vars: Vars
    innerType: Instance
}
export type $ZsGenericInstantiationOf<Generic> = Generic extends {
    def: {
        innerType: infer Instance
    }
}
    ? Instance
    : never

export type $ZsGenericVarsOf<Generic> = Generic extends {
    def: {
        vars: infer Vars
    }
}
    ? Vars
    : never
export class ZsGeneric<
    Instance extends ZsGeneralizableType = ZsGeneralizableType,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsDeclaration<ZsGenericDef<Vars, Instance>> {
    readonly name: string = this.def.innerType.name
    readonly vars = this.def.vars
    make<
        Args extends [
            ...{
                [I in keyof Vars]: $SchemaSubtypeOf<Vars[I]["def"]["extends"]>
            }
        ]
    >(...args: Args): ZsInstantiation<this, Args> {
        return ZsInstantiation.create(this, args)
    }

    static create<
        Instance extends ZsGeneralizableType,
        Vars extends ZsTypeVars
    >(innerType: Instance, vars: Vars): ZsGeneric<Instance, Vars> {
        return new ZsGeneric({
            id: declarationIds.next(),
            zsType: ZsDeclKind.Generic,
            innerType,
            vars
        })
    }
}
