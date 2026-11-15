import { ZodType, core, z } from "zod"
import { $ZsTypeDef } from "./types.js"

export type ZsMonoLike<Type = any> = ZodType<Type, Type>

// Zod 4's runtime constructor is not generic; reify our custom internals here.
const MonoBase = ZodType as new <Type, Def extends $ZsTypeDef>(
    def: Def
) => ZodType<Type, Type, core.$ZodTypeInternals<Type, Type> & { def: Def }>
export abstract class ZsMonoType<
    Monotype = any,
    Def extends $ZsTypeDef = $ZsTypeDef
> extends MonoBase<Monotype, Def> {
    static [Symbol.hasInstance](value: unknown): boolean {
        return (
            typeof value === "object" &&
            value !== null &&
            this.prototype.isPrototypeOf(value)
        )
    }

    constructor(def: Omit<Def, "type"> & { type?: "custom" }) {
        super({ ...def, type: "custom" } as Def)
        this._zod.constr = this.constructor as typeof this._zod.constr
        this._zod.parse = (payload, context) =>
            this.actsLike._zod.run(payload, context)
        // Zod runs its deferred initializer before subclass parsing is installed.
        if (!this._zod.run) {
            this._zod.run = this._zod.parse
        }
        for (const key of ["values", "optin", "optout"] as const) {
            Object.defineProperty(this._zod, key, {
                configurable: true,
                get: () => this.actsLike._zod[key]
            })
        }
    }

    abstract readonly actsLike: ZodType
}
