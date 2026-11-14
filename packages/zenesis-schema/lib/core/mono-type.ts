import { ZodType, core } from "zod"
import { Ref_SchemaDefOf, ZsTypeDef, type SchemaOf } from "./types.js"

export type ZsMonoLike<Type = any> = SchemaOf<any, Type, Type>

// Zod 4's runtime constructor is not generic; reify our custom internals here.
const MonoBase = ZodType as new <Type, Def extends ZsTypeDef>(
    def: Def
) => ZodType<Type, Type, any>

export abstract class ZsMonoType<
    Monotype = any,
    Def extends ZsTypeDef = ZsTypeDef
> extends MonoBase<Monotype, Def> {
    declare readonly def: Def
    declare readonly type: Def["type"]
    // Zod containers require native internals; public definitions retain our kind.
    declare readonly _zod: core.$ZodTypeInternals<Monotype, Monotype>

    static [Symbol.hasInstance](value: unknown): boolean {
        return (
            typeof value === "object" &&
            value !== null &&
            this.prototype.isPrototypeOf(value)
        )
    }

    constructor(def: Def) {
        super(def)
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

    abstract readonly actsLike: ZsMonoLike<Monotype>
}
