import { createContext, type UseContext } from "unctx"
import { zenesisError } from "../errors.js"

export interface ZsOwnedDeclaration {
    readonly def: {
        readonly zsType: "declaration"
        readonly id: number
        readonly inner: { readonly def: { readonly zsType: string } }
    }
}

export const REGISTER = Symbol("register")
export interface ZsOwner {
    [REGISTER](thing: any): string
}

export interface ZsParent {
    readonly def: {
        readonly id: string
    }
}

export function isOwner(value: unknown): value is ZsOwner {
    return (
        typeof value === "object" &&
        value !== null &&
        REGISTER in value &&
        typeof (value as any)[REGISTER] === "function"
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

/**
 * Binds producer calls and any returned iterable to an ambient owner, preserving `this`.
 */
export function bindProducer<This, Args extends unknown[], Result>(
    f: (this: This, ...args: Args) => Result,
    owner: ZsOwner
): (
    this: This,
    ...args: Args
) => Result extends Iterable<infer Value> ? Iterable<Value> : Result
export function bindProducer<This, Args extends unknown[], Result>(
    f: (this: This, ...args: Args) => Result,
    owner: ZsOwner
) {
    return function (this: This, ...args: Args) {
        const result = OriginContextTracker.run(owner, () =>
            f.apply(this, args)
        )
        return isIterable(result)
            ? OriginContextTracker.bindIterable(owner, result)
            : result
    }
}

function isIterable(value: unknown): value is Iterable<unknown> {
    return (
        value !== null &&
        (typeof value === "object" || typeof value === "function") &&
        Symbol.iterator in value &&
        typeof value[Symbol.iterator] === "function"
    )
}
