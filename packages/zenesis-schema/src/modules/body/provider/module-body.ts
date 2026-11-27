import { seq } from "doddle"
import { createImportReference } from "../create-import-reference.js"
import { __ZENESIS_IMPORT__ } from "../../../core/symbols.js"
import { ZsDeclKind } from "../../../declarations/kinds.js"
import type {
    $DeclName,
    $DeclsShape,
    $Has_DeclarationShape,
    $ZsNodeWithKind
} from "../../../core/bases/constraints.js"
import type { ZsModuleKind } from "../../kinds.js"
import { zenesisError } from "../../../core/errors/errors.js"
import { REGISTER, type ZsOwner, type ZsOwned } from "../../../core/owners/owner.js"
import { bindProducer } from "../../../core/owners/owner-tracker.js"
import { ZsStruct } from "../../../core/bases/struct/struct.js"
import { SchemaSet } from "../../../utils/schema-set.js"
import type { DeclarationProducer } from "./declaration-provider.js"

export const symActual = Symbol("actual")

export interface ZsDeclarationBodyDef<
    Decls extends $Has_DeclarationShape,
    Parent extends ZsOwned = ZsOwned
> {
    producer: DeclarationProducer<Parent, Decls>
    parent: Parent
}

/** Holds one invocation's exports, local registrations and lookup caches. */
export class ZsDeclarationBody<
    Decls extends $Has_DeclarationShape = $Has_DeclarationShape,
    Parent extends ZsOwned = ZsOwned
> extends ZsStruct<ZsDeclarationBodyDef<Decls, Parent>> {
    private readonly _all = new SchemaSet<$Has_DeclarationShape>()
    private readonly _names = new Set<string>()
    _last = {} as $DeclsShape<Decls>
    private readonly _childOwner: ZsOwner = {
        [REGISTER]: (node: $Has_DeclarationShape) => this._register(node, this.def.parent)
    }
    private _declarations = seq(() => {
        const self = this
        return seq(function* () {
            const declarations = bindProducer(
                self.def.producer,
                self._childOwner
            )({ owner: self._childOwner, parent: self.def.parent })
            const yielded = new SchemaSet<$Has_DeclarationShape>()
            for (const declaration of declarations) {
                self._assertOwned(declaration, "yielded")
                if (yielded.has(declaration)) {
                    throw zenesisError({
                        code: "module/double-yield",
                        message: `Declaration "${declaration.def.name}" was yielded more than once`
                    })
                }
                yielded.add(declaration)
                declaration.def.exported = true
                yield declaration
            }
            for (const declaration of self._all) {
                if (!yielded.has(declaration)) {
                    yield declaration
                }
            }
        })
    }).cache()

    /**
     * Validates that `node` is an actual declaration owned by this provider, not a reference or a
     * foreign node.
     */
    private _assertOwned(node: $Has_DeclarationShape, verb: string) {
        if (__ZENESIS_IMPORT__ in node && node[__ZENESIS_IMPORT__] === true) {
            throw zenesisError({
                code: "module/reference-declared",
                message: `A reference cannot be ${verb} as a declaration: ${node.def.name}`
            })
        }
        if (node.def.owner !== this._childOwner) {
            throw zenesisError({
                code: "module/foreign-node",
                message: `Node "${node.def.name}" belongs to a different owner and cannot be ${verb} here`
            })
        }
    }

    resolve() {
        for (const _ of this._declarations) {
        }
    }

    /** Checks registered names without advancing the declaration producer. */
    isNameCurrentlyAvailable(name: string): boolean {
        return !this._names.has(name)
    }

    private _assertNameAvailable(name: string) {
        if (!this.isNameCurrentlyAvailable(name)) {
            throw zenesisError({
                code: "module/name-collision",
                message: `A declaration named "${name}" already exists in this module`
            })
        }
    }

    private _assertIdAvailable(node: $Has_DeclarationShape) {
        if (this._all.has(node)) {
            throw zenesisError({
                code: "module/id-collision",
                message: `A declaration with id "${node.id}" already exists in this module`
            })
        }
    }

    private _assertExported(node: $Has_DeclarationShape) {
        if (!node.def.exported) {
            throw zenesisError({
                code: "module/not-exported",
                message: `Declaration "${node.def.name}" is not exported`
            })
        }
    }

    private _register(node: $Has_DeclarationShape, parent: ZsOwned): string {
        this._assertOwned(node, "registered")
        this._assertNameAvailable(node.def.name)
        const id = `${parent.id}:${node.def.name}`
        // SchemaSet needs the final ID before the constructor receives the registration result.
        Object.assign(node.def, { id })
        this._assertIdAvailable(node)
        this._names.add(node.def.name)
        this._all.add(node)
        return id
    }

    *[Symbol.iterator]() {
        yield* this._declarations
    }

    constructor(def: ZsDeclarationBodyDef<Decls, Parent>) {
        super(def)
    }

    /**
     * Pulls an export out of the provider, evaluating the scope as it does so. Returns the actual
     * declaration, not a proxy.
     */
    pull<Name extends $DeclName<Decls>>(name: Name): $DeclsShape<Decls>[Name] {
        if (this._last[name]) {
            return this._last[name]
        }
        for (const item of this._declarations) {
            if (item.def.zsType === ZsDeclKind.Value) {
                continue
            }
            if (!item.def.exported) {
                this._assertExported(item)
            }

            if (item.def.name === name) {
                return (this._last[name] = item as $DeclsShape<Decls>[Name])
            }
        }
        throw new Error(`No export named ${name}`)
    }

    /**
     * Returns a lazy reference to one of this provider's exports, said to come from the given
     * `origin`.
     */
    ref<Name extends keyof typeof this._last & string>(
        origin: $ZsNodeWithKind<ZsModuleKind> & { name: string },
        name: Name
    ): (typeof this._last)[Name] {
        return createImportReference({
            name,
            text: `import ${name} from ${origin.name}`,
            deref: () => this.pull(name as any) as any,
            origin
        }) as any
    }

    /** Returns a proxy giving lazy access to this provider's exports, checked at compile time. */
    proxy<Module extends $ZsNodeWithKind<ZsModuleKind> & { name: string }>(
        actual: Module
    ): Module & $DeclsShape<Decls> {
        return new Proxy(actual, {
            get: (target, prop) => {
                if (prop in target) {
                    return Reflect.get(target as any, prop)
                }
                if (typeof prop === "string") {
                    return this.ref(actual, prop as any)
                }
                if (prop === symActual) {
                    return actual
                }
                return Reflect.get(target as any, prop)
            }
        }) as any
    }
}
