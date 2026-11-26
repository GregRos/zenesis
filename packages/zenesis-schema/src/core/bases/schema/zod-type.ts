import { ZodType as BaseZodType, type core } from "zod"
import type { ZsDef } from "../struct/struct.js"

export type $ZsTypeDef<Def extends ZsDef = ZsDef> = Def &
    core.$ZodTypeDef & {
        type: "custom"
    }

// Zod's runtime constructor is not generic; expose our custom internals here.
export const ZodType = BaseZodType as new <Type, Def extends $ZsTypeDef>(
    def: Def
) => BaseZodType<Type, Type, core.$ZodTypeInternals<Type, Type> & { def: Def }>
