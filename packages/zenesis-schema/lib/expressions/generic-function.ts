import { output, z } from "zod"
import { ZsTypeDef } from "../core/types.js"
import { ZsMonoType } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"
import { ZsTypeVars } from "../generics/type-var.js"
import { ZsFunction } from "./function.js"

export interface ZsGenericFunctionDef<
    Vars extends ZsTypeVars,
    Func extends ZsFunction
> extends ZsTypeDef {
    type: ZsTypeKind.ZsGenericFunction
    vars: Vars
    innerType: Func
}

export class ZsGenericFunction<
    Vars extends ZsTypeVars = ZsTypeVars,
    Func extends ZsFunction = ZsFunction
> extends ZsMonoType<output<Func>, ZsGenericFunctionDef<Vars, Func>> {
    readonly actsLike = this.def.innerType

    static create<Vars extends ZsTypeVars, Func extends ZsFunction>(
        vars: Vars,
        func: Func
    ): ZsGenericFunction<Vars, Func> {
        return new ZsGenericFunction({
            type: ZsTypeKind.ZsGenericFunction,
            vars,
            innerType: func
        })
    }
}
const a = z.function({
    input: z.tuple([z.number()])
})
declare let aa: z.infer<typeof a>
