import { seq, Seq } from "doddle"
import { ZsValue } from "../declarations/value.js"

import { ZsExportable, ZsExportableTypeLike } from "../utils/unions.js"
import { SchemaSet } from "../utils/schema-set.js"
import { createImportReference } from "./zenesis-import.js"
import { ZsZenesisModule } from "./zenesis-module.js"
import { ModuleScopedFactory, type ZsModuleScope } from "./module-builder.js"

export type $ExportNameOf<Export extends ZsExportable> = Export extends {
    name: string
}
    ? Export["name"]
    : never

export type $ExportsShape<Exports extends ZsExportable> = {
    [Export in Extract<Exports, ZsExportableTypeLike> as $ExportNameOf<Export> &
        string]: Export
}

export const symActual = Symbol("actual")

/**
 * A module body contains exported and local declarations backed by a lazy scope.
 * It's used by files and other modules.
 */
export class ZsModuleBody<Exports extends ZsExportable = ZsExportable>
    implements Iterable<ZsExportable>
{
    protected _seq: Seq<Exports>
    private readonly _all = new SchemaSet<ZsExportable>()
    _last = {} as $ExportsShape<Exports>;

    *[Symbol.iterator]() {
        const yielded = new SchemaSet<ZsExportable>()
        for (const declaration of this._seq) {
            if (!yielded.has(declaration)) {
                yielded.add(declaration)
                yield declaration
            }
        }
        for (const declaration of this._all) {
            if (!yielded.has(declaration)) {
                yielded.add(declaration)
                yield declaration
            }
        }
    }

    constructor(exports: Iterable<Exports> | ZsModuleScope<Exports>) {
        const body = this
        this._seq = seq(function* () {
            const declarations =
                typeof exports === "function"
                    ? exports.call(new ModuleScopedFactory(body))
                    : exports
            for (const declaration of declarations) {
                body._all.add(declaration)
                declaration.def.exported = true
                yield declaration
            }
        }).cache()
    }

    /**
     * Pulls an export out of the module body, evaluating the body as it does so. This
     * returns the actual exported type, not a proxy.
     * @param name
     * @returns
     */
    pull<Name extends $ExportNameOf<Exports>>(name: Name) {
        if (this._last[name]) {
            return this._last[name]
        }
        for (const item of this._seq) {
            if (item instanceof ZsValue) {
                continue
            }
            if (item.name === name) {
                return (this._last[name] = item as $ExportsShape<Exports>[Name])
            }
        }

        throw new Error(`No export named ${name}`)
    }

    /**
     * Returns a lazy reference to one of this module body's exports. It will be said to
     * come from the given `origin`.
     */
    ref<Name extends keyof typeof this._last & string>(
        origin: ZsZenesisModule,
        name: Name
    ): (typeof this._last)[Name] {
        type Export = $ExportsShape<Exports>[Name] & ZsExportableTypeLike
        return createImportReference<Export>({
            name,
            text: `import ${name} from ${origin.name}`,
            deref: () => this.pull(name) as Export,
            origin
        })
    }

    /**
     * Returns a proxy that allows lazy access to this module's body exports. The proxy
     * is checked during compile time.
     * @param actual The module being proxied.
     * @returns
     */
    proxy<Module extends ZsZenesisModule>(
        actual: Module
    ): $ExportsShape<Exports> {
        return new Proxy(actual, {
            get: (target, prop) => {
                if (typeof prop === "string") {
                    return this.ref(actual, prop as any)
                }
                if (prop === symActual) {
                    return actual
                }
                return Reflect.get(actual as any, prop)
            }
        }) as any
    }

    static create<Exports extends ZsExportable>(
        exports: ZsModuleScope<Exports>
    ) {
        return new ZsModuleBody(exports)
    }
}
