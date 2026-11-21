import { z } from "zod"
import { declarationIds } from "../core/id-provider.js"
import type { $ZsExportableTypeDef } from "../core/types.js"
import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { ZsExternalModule } from "./foreign-module.js"
import { ZsInstantiation } from "../generics/instantiation.js"

export interface ZsExternalImportDef<As extends any>
    extends $ZsExportableTypeDef {
    readonly zsType: ZsDeclKind.ExternalImport
    readonly name: string
    readonly origin: ZsExternalModule
    staticType(): As
}

export const foreignShape = Symbol("foreignShape")
/**
 * Represents a type imported from a non-Zenesis module. Because it's external,
 * nothing is known about it, so you're not going to get any type checking.
 */
export class ZsExternalImport<As = any> extends ZsMonoType<
    As,
    ZsExternalImportDef<As>
> {
    readonly actsLike = z.any()
    readonly name = this.def.name
    readonly origin = this.def.origin

    get shape(): any {
        return {
            [foreignShape]: true
        }
    }
    /**
     * Assuming this import is generic, will instantiate it with the given
     * type arguments. Produces invalid code if the import is not generic.
     * @param typeArgs The type arguments to instantiate with.
     * @throws If no type arguments are provided.
     */
    make(
        ...typeArgs: [ZsMonoLike, ...ZsMonoLike[]]
    ): ZsInstantiation<ZsExternalImport<As>, typeof typeArgs> {
        if (typeArgs.length === 0) {
            throw new Error("Empty type arguments provided.")
        }
        return ZsInstantiation.create(this, typeArgs)
    }
    as<As = any>(): ZsExternalImport<As> {
        return this as unknown as ZsExternalImport<As>
    }
    static create<As = any>(
        exporter: ZsExternalModule,
        name: string
    ): ZsExternalImport<As> {
        return new ZsExternalImport<As>({
            id: declarationIds.next(),
            zsType: ZsDeclKind.ExternalImport,
            origin: exporter,
            name,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
