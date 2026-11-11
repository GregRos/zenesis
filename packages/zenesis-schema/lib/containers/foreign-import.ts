import { z } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { ZsExportableTypeDef } from "../core/types.js"
import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"
import { createInstantiation } from "../generics/made.js"
import { ZsExternalModule } from "./foreign-module.js"

export interface ZsForeignDef<As extends any> extends ZsExportableTypeDef {
    readonly type: ZsTypeKind.ZsExternalImport
    readonly name: string
    readonly origin: ZsExternalModule
    staticType(): As
}

export const foreignShape = Symbol("foreignShape")
/**
 * Represents a type imported from a non-Zenesis module. Because it's external,
 * nothing is known about it, so you're not going to get any type checking.
 */
export class ZsExternalImport<As extends object = any> extends ZsMonoType<
    As,
    ZsForeignDef<As>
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
    make(...typeArgs: [ZsMonoLike, ...ZsMonoLike[]]): ZsExternalImport<As> {
        const values = Object.values(typeArgs) as any[]
        if (values.length === 0) {
            throw new Error("Empty type arguments provided.")
        }
        return createInstantiation({
            deref: () => this,
            text: `ZsForeignImport ${this.def.name}`,
            typeArgs: typeArgs,
            name: this.name
        })
    }
    static create<As extends object>(
        exporter: ZsExternalModule,
        name: string
    ): ZsExternalImport<As> {
        return new ZsExternalImport<As>({
            id: declarationIds.next(),
            type: ZsTypeKind.ZsExternalImport,
            origin: exporter,
            name,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
