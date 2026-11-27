import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { output, z } from "zod"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import type { ZsTypeVars } from "../../core/generics/type-var.js"
import { ZsFunction } from "./function.js"

export interface ZsGenericFunctionDef<Vars extends ZsTypeVars, Func extends ZsFunction>
    extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsGenericFunction
    vars: Vars
    innerType: Func
}

export class ZsGenericFunction<
    Vars extends ZsTypeVars = ZsTypeVars,
    Func extends ZsFunction = ZsFunction
> extends ZsMonoType<output<Func>, ZsGenericFunctionDef<Vars, Func>> {
    protected [__VALIDATES_LIKE__]() {
        return this.def.innerType
    }

    static create<Vars extends ZsTypeVars, Func extends ZsFunction>(
        vars: Vars,
        func: Func
    ): ZsGenericFunction<Vars, Func> {
        return new ZsGenericFunction({
            zsType: ZsTypeKind.ZsGenericFunction,
            vars,
            innerType: func
        })
    }
}
