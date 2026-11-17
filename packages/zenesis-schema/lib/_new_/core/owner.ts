import { createContext, type UseContext } from "unctx"
import { zenesisError } from "../../errors.js"

export interface ZsOwnedDeclaration {
    readonly def: {
        readonly zsType: "declaration"
        readonly id: number
        readonly inner: { readonly def: { readonly zsType: string } }
    }
}

export interface ZsOwner {
    _register(declaration: ZsOwnedDeclaration): void
}

export function isOwner(value: unknown): value is ZsOwner {
    return (
        typeof value === "object" &&
        value !== null &&
        "_register" in value &&
        typeof value._register === "function"
    )
}

export class OriginTracker<Origin extends object> {
    private readonly _contexts: UseContext<Origin>[] = []

    private _active() {
        for (let depth = this._contexts.length - 1; depth >= 0; depth--) {
            const origin = this._contexts[depth].tryUse()
            if (origin !== null) {
                return { origin, depth }
            }
        }
        return undefined
    }

    get current(): Origin | undefined {
        return this._active()?.origin
    }

    run<Result>(origin: Origin, callback: () => Result): Result {
        // unctx rejects different instances nested in the same context.
        const depth = (this._active()?.depth ?? -1) + 1
        const context = (this._contexts[depth] ??= createContext<Origin>({
            asyncContext:
                !!globalThis.process?.versions?.node ||
                "AsyncLocalStorage" in globalThis
        }))
        return context.call(origin, callback)
    }

    bindIterator<Value>(
        origin: Origin,
        iterator: Iterator<Value, unknown, unknown>
    ): IterableIterator<Value, unknown, unknown> {
        const tracker = this
        return {
            next(...args: [] | [unknown]) {
                return tracker.run(origin, () => iterator.next(...args))
            },
            return(value?: unknown) {
                return tracker.run(origin, () =>
                    iterator.return
                        ? iterator.return(value)
                        : { done: true, value }
                )
            },
            throw(error?: unknown) {
                return tracker.run(origin, () => {
                    if (iterator.throw) {
                        return iterator.throw(error)
                    }
                    throw error
                })
            },
            [Symbol.iterator]() {
                return this
            }
        }
    }

    bindIterable<Value>(
        origin: Origin,
        iterable: Iterable<Value>
    ): Iterable<Value> {
        return {
            [Symbol.iterator]: () =>
                this.run(origin, () =>
                    this.bindIterator(origin, iterable[Symbol.iterator]())
                )
        }
    }
}

export const OriginContextTracker = new OriginTracker<ZsOwner>()

export function requireOwner(explicit?: ZsOwner, captured?: ZsOwner): ZsOwner {
    const owner = explicit ?? captured ?? OriginContextTracker.current
    if (!isOwner(owner)) {
        return zenesisError({
            code: "declaration/missing-owner",
            message: "Declare requires an explicit owner or an active origin."
        })
    }
    return owner
}
