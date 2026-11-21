import { seq, Seq } from "doddle"
import { createImportReference } from "./create-import-reference.js"
import { symVia } from "../../core/references.js"
import { ZsDeclKind } from "../../declarations/kinds.js"
import type { $ZsNodeWithKind } from "../../core/constraints.js"
import type { ZsModuleKind } from "../kinds.js"
import { zenesisError } from "../../core/errors/errors.js"
import { REGISTER, type ZsOwner, type ZsOwned } from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import { ZsStruct } from "../../core/bases/struct.js"
import type {
    $DeclName,
    $DeclsShape,
    DeclarationProducer,
    ZsDeclarationLike
} from "./declaration-provider.js"

export const symActual = Symbol("actual")

export interface ZsDeclarationBodyDef<
    Decls extends ZsDeclarationLike,
    Parent extends ZsOwned = ZsOwned
> {
    producer: DeclarationProducer<Parent, Decls>
    parent: Parent
}

/** Holds one invocation's exports, local registrations and lookup caches. */
export class ZsDeclarationBody<
    Decls extends ZsDeclarationLike = ZsDeclarationLike,
    Parent extends ZsOwned = ZsOwned
> extends ZsStruct<ZsDeclarationBodyDef<Decls, Parent>> {
    private readonly _all = new Set<ZsDeclarationLike>()
    private readonly _names = new Set<string>()
    private readonly _ids = new Set<string>()
    _last = {} as $DeclsShape<Decls>
    private readonly _owner: ZsOwner = {
        [REGISTER]: (node: ZsDeclarationLike) => this._register(node, this.def.parent)
    }
    private _declarations = seq(() => {
        const self = this
        return seq(function* () {
            const declarations = bindProducer(
                self.def.producer,
                self._owner
            )({ owner: self._owner, parent: self.def.parent })
            const yielded = new Set<ZsDeclarationLike>()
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
    private _assertOwned(node: ZsDeclarationLike, verb: string) {
        if (symVia in node) {
            throw zenesisError({
                code: "module/reference-declared",
                message: `A reference cannot be ${verb} as a declaration: ${node.def.name}`
            })
        }
        if (node.def.owner !== this._owner) {
            throw zenesisError({
                code: "module/foreign-node",
                message: `Node "${node.def.name}" belongs to a different owner and cannot be ${verb} here`
            })
        }
    }

    private _assertNameAvailable(name: string) {
        if (this._names.has(name)) {
            throw zenesisError({
                code: "module/name-collision",
                message: `A declaration named "${name}" already exists in this module`
            })
        }
    }

    private _assertIdAvailable(id: string) {
        if (this._ids.has(id)) {
            throw zenesisError({
                code: "module/id-collision",
                message: `A declaration with id "${id}" already exists in this module`
            })
        }
    }

    private _assertExported(node: ZsDeclarationLike) {
        if (!node.def.exported) {
            throw zenesisError({
                code: "module/not-exported",
                message: `Declaration "${node.def.name}" is not exported`
            })
        }
    }

    private _register(node: ZsDeclarationLike, parent: ZsOwned): string {
        this._assertOwned(node, "registered")
        this._assertNameAvailable(node.def.name)
        const id = `${parent.def.id}:${node.def.name}`
        this._assertIdAvailable(id)
        this._names.add(node.def.name)
        this._ids.add(id)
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
    ): $DeclsShape<Decls> {
        return new Proxy(actual, {
            get: (target, prop) => {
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
