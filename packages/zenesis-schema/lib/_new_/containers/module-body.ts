import { seq } from "doddle"
import { createReference, type ZsReferenceDef } from "../../core/reference.js"
import { ZsRefKind } from "../../core/ref-kind.js"
import { zenesisError } from "../../errors.js"
import {
    OriginContextTracker,
    type ZsOwnedDeclaration,
    type ZsOwner
} from "../core/owner.js"
import {
    ZsDeclareType,
    ZsDeclareGeneric,
    ZsDeclareValue,
    type ZsModuleDeclaration
} from "../core/struct.js"
import { ModuleScopedFactory } from "./module-builder.js"

export type ZsModuleScope<Exports extends ZsModuleDeclaration> = (
    this: ModuleScopedFactory
) => Iterable<Exports>
export type ZsTypeExport = ZsDeclareType | ZsDeclareGeneric
export type $ExportsShape<Exports extends ZsModuleDeclaration> = {
    [Export in Extract<Exports, ZsTypeExport> as Export["name"]]: Export
}
export const symActual = Symbol("actual")

export class ZsModuleBody<
        Exports extends ZsModuleDeclaration = ZsModuleDeclaration
    >
    implements Iterable<ZsModuleDeclaration>, ZsOwner
{
    private readonly _all = new Map<number, ZsModuleDeclaration>()
    private readonly _last = new Map<string, ZsTypeExport>()
    private readonly _exports

    constructor(exports: Iterable<Exports> | ZsModuleScope<Exports>) {
        const body = this
        const source = OriginContextTracker.bindIterable(this, {
            [Symbol.iterator]() {
                const declarations =
                    typeof exports === "function"
                        ? exports.call(new ModuleScopedFactory(body))
                        : exports
                return declarations[Symbol.iterator]()
            }
        })
        this._exports = seq(source)
            .map(declaration => {
                this._register(declaration)
                declaration.def.exported = true
                return declaration
            })
            .cache()
    }

    _register(declaration: ZsOwnedDeclaration) {
        if (
            !(declaration instanceof ZsDeclareType) &&
            !(declaration instanceof ZsDeclareGeneric) &&
            !(declaration instanceof ZsDeclareValue)
        ) {
            return zenesisError({
                code: "module/undeclared-entity",
                message:
                    "Module bodies only accept declared types, generics, and values."
            })
        }
        if (!this._all.has(declaration.def.id)) {
            this._all.set(declaration.def.id, declaration)
        }
    }

    *[Symbol.iterator](): IterableIterator<ZsModuleDeclaration> {
        const yielded = new Set<number>()
        for (const declaration of this._exports) {
            if (!yielded.has(declaration.def.id)) {
                yielded.add(declaration.def.id)
                yield declaration
            }
        }
        for (const declaration of this._all.values()) {
            if (!yielded.has(declaration.def.id)) {
                yielded.add(declaration.def.id)
                yield declaration
            }
        }
    }

    pull<Name extends keyof $ExportsShape<Exports> & string>(
        name: Name
    ): $ExportsShape<Exports>[Name] {
        const previous = this._last.get(name)
        if (previous) {
            return previous as $ExportsShape<Exports>[Name]
        }
        for (const declaration of this._exports) {
            if (
                !(declaration instanceof ZsDeclareValue) &&
                declaration.name === name
            ) {
                this._last.set(name, declaration)
                return declaration as $ExportsShape<Exports>[Name]
            }
        }
        return zenesisError({
            code: "module/missing-export",
            message: `No export named ${name}`
        })
    }

    ref<Name extends keyof $ExportsShape<Exports> & string>(
        origin: { readonly name: string },
        name: Name
    ) {
        type Export = $ExportsShape<Exports>[Name] & ZsTypeExport
        return createReference<
            ZsReferenceDef<Export> & {
                readonly origin: typeof origin
            }
        >(ZsRefKind.Import, {
            name,
            text: `import ${name} from ${origin.name}`,
            origin,
            deref: () => this.pull(name) as Export
        })
    }

    proxy<Module extends { readonly name: string }>(
        module: Module
    ): $ExportsShape<Exports> {
        return new Proxy(module, {
            get: (target, key) => {
                if (key === symActual) {
                    return target
                }
                if (typeof key === "string") {
                    return this.ref(
                        module,
                        key as keyof $ExportsShape<Exports> & string
                    )
                }
                return Reflect.get(target, key)
            }
        }) as $ExportsShape<Exports>
    }

    static create<Exports extends ZsModuleDeclaration>(
        exports: ZsModuleScope<Exports>
    ) {
        return new ZsModuleBody(exports)
    }
}
