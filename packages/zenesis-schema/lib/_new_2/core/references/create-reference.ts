import { doddle } from "doddle"
import { ZsRefKind } from "../../../core/ref-kind.js"
import { zenesisError } from "../errors/errors.js"
import { symVia, type ZsReferenceDef, type ZsRefInput } from "./reference.js"

export function createReference<Ref extends ZsReferenceDef<{}>>(
    kind: ZsRefKind,
    referenceInput: ZsRefInput<Ref>
): Ref & ReturnType<Ref["deref"]> {
    const refTarget = doddle(referenceInput.deref)
    const reference = {
        ...referenceInput,
        [symVia]: kind,
        deref: refTarget.pull,
        via: kind,
        equals: undefined,
        get isResolved() {
            return refTarget.info.isReady
        }
    }
    function raiseIllegal(action: string): () => never {
        return () => {
            throw zenesisError({
                code: "reference/illegal-operation",
                message: `Cannot ${action} on ${reference.via} "${reference.name}".`
            })
        }
    }
    return new Proxy(
        {
            ...reference,
            [symVia]: reference.via
        },
        {
            get(target, prop, receiver) {
                if (prop === symVia) {
                    return reference.via
                }
                if (prop in target) {
                    return (target as any)[prop]
                }
                const inner = reference.deref()

                if (!(prop in inner)) {
                    throw zenesisError({
                        code: "reference/prop-not-found",
                        message: `Property "${String(prop)}" not found in ${reference.via} reference to "${reference.name}".`
                    })
                }
                const result = (inner as any)[prop]
                if (typeof result === "function") {
                    // Instantiations must retain the import or self-reference as their target.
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
