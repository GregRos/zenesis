import { __VALIDATES_LIKE__ } from "../../../symbols.js"
import type { ZodType as BaseZodType } from "zod"
import { REGISTER } from "../../owners/owner.js"
import type { ZsOwnedStructDef } from "../struct/struct.js"
import { ZodType, type $ZsTypeDef } from "./zod-type.js"

export abstract class ZsMonoType<
    Monotype = any,
    Def extends $ZsTypeDef = $ZsTypeDef
> extends ZodType<Monotype, Def> {
    static [Symbol.hasInstance](value: unknown): boolean {
        return typeof value === "object" && value !== null && this.prototype.isPrototypeOf(value)
    }

    constructor(def: Omit<Def, "type"> & { type?: "custom" }) {
        super({ ...def, type: "custom" } as Def)
        this._zod.constr = this.constructor as typeof this._zod.constr
        this._zod.parse = (payload, context) =>
            this[__VALIDATES_LIKE__]()._zod.run(payload, context)
        // Zod runs its deferred initializer before subclass parsing is installed.
        if (!this._zod.run) {
            this._zod.run = this._zod.parse
        }
        for (const key of ["values", "optin", "optout"] as const) {
            Object.defineProperty(this._zod, key, {
                configurable: true,
                get: () => this[__VALIDATES_LIKE__]()._zod[key]
            })
        }
    }

    protected abstract [__VALIDATES_LIKE__](): BaseZodType
}

// Zod clones (describe, meta, refine, ...) re-run constructors with the original def; keep its ID.
function existingId(def: object): string | undefined {
    const id = (def as { id?: unknown }).id
    return typeof id === "string" && id !== "" ? id : undefined
}

export abstract class ZsOwnedMonoType<
    Monotype,
    Def extends ZsOwnedStructDef & $ZsTypeDef
> extends ZsMonoType<Monotype, Def> {
    constructor(def: Omit<Def, "id" | "type"> & { type?: "custom" }) {
        super({ ...def, id: "" } as Omit<Def, "type"> & { type?: "custom" })
        this.def.id = existingId(def) ?? def.owner[REGISTER](this)
    }

    get id(): string {
        return this.def.id
    }
}
