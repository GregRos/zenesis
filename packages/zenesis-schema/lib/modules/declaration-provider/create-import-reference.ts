import { doddle } from "doddle"
import type { $Has_DeclarationShape, $ZsNodeWithKind } from "../../core/constraints.js"
import { zenesisError } from "../../core/errors/errors.js"
import { __ZENESIS_IMPORT__ } from "../../symbols.js"
import type { ZsModuleKind } from "../kinds.js"

export interface ZsImportRefDef<ZType extends $Has_DeclarationShape> {
    readonly [__ZENESIS_IMPORT__]: true
    readonly name: string
    readonly text: string
    readonly isResolved: boolean
    readonly origin: $ZsNodeWithKind<ZsModuleKind>
    deref(): ZType
}

export type $ZsImportRef<ZType extends $Has_DeclarationShape = $Has_DeclarationShape> = ZType &
    ZsImportRefDef<ZType>

export function createImportReference<ZType extends $Has_DeclarationShape>(
    importInfo: Omit<ZsImportRefDef<ZType>, typeof __ZENESIS_IMPORT__ | "isResolved">
): $ZsImportRef<ZType> {
    const refTarget = doddle(importInfo.deref)
    const reference = {
        ...importInfo,
        [__ZENESIS_IMPORT__]: true,
        deref: refTarget.pull,
        equals: undefined,
        get isResolved() {
            return refTarget.info.isReady
        }
    }
    function raiseIllegal(action: string): () => never {
        return () => {
            throw zenesisError({
                code: "reference/illegal-operation",
                message: `Cannot ${action} on import "${reference.name}".`
            })
        }
    }
    return new Proxy(
        {
            ...reference
        },
        {
            get(target, prop, receiver) {
                if (prop in target) {
                    return (target as any)[prop]
                }
                const inner = reference.deref()

                if (!(prop in inner)) {
                    throw zenesisError({
                        code: "reference/prop-not-found",
                        message: `Property "${String(prop)}" not found in import reference to "${reference.name}".`
                    })
                }
                const result = (inner as any)[prop]
                if (typeof result === "function") {
                    // Instantiations must retain the import reference as their target.
                    return result.bind(prop === "make" ? receiver : inner)
                }
                return result
            },
            getPrototypeOf(target) {
                return Object.getPrototypeOf(reference.deref())
            },
            set: raiseIllegal("set"),
            deleteProperty: raiseIllegal("delete"),
            defineProperty: raiseIllegal("define"),
            ownKeys: () =>
                Reflect.ownKeys([...Object.keys(reference), ...Object.keys(reference.deref())]),
            has(target, prop) {
                return prop in reference || prop in reference.deref()
            },
            getOwnPropertyDescriptor(target, prop) {
                const desc =
                    Object.getOwnPropertyDescriptor(reference, prop) ||
                    Object.getOwnPropertyDescriptor(reference.deref(), prop)
                if (desc) {
                    desc.configurable = false
                }
                return desc
            }
        }
    ) as any
}
