import type { ZsDeclarable } from "./unions.js"

export class SchemaMap<Schema extends { def: { id: string | number } }, Value>
    implements Iterable<[Schema, Value]>
{
    private readonly _entries = new Map<string | number, [Schema, Value]>()

    constructor(entries?: Iterable<readonly [Schema, Value]>) {
        if (entries) {
            for (const [schema, value] of entries) {
                this.set(schema, value)
            }
        }
    }

    get size(): number {
        return this._entries.size
    }

    get(schema: Schema): Value | undefined {
        return this._entries.get(schema.def.id)?.[1]
    }

    has(schema: Schema): boolean {
        return this._entries.has(schema.def.id)
    }

    set(schema: Schema, value: Value): this {
        const id = schema.def.id
        const key = this._entries.get(id)?.[0] ?? schema
        this._entries.set(id, [key, value])
        return this
    }

    delete(schema: Schema): boolean {
        return this._entries.delete(schema.def.id)
    }

    clear(): void {
        this._entries.clear()
    }

    *keys(): IterableIterator<Schema> {
        for (const [schema] of this._entries.values()) {
            yield schema
        }
    }

    *values(): IterableIterator<Value> {
        for (const [, value] of this._entries.values()) {
            yield value
        }
    }

    *entries(): IterableIterator<[Schema, Value]> {
        for (const [schema, value] of this._entries.values()) {
            yield [schema, value]
        }
    }

    [Symbol.iterator](): IterableIterator<[Schema, Value]> {
        return this.entries()
    }

    forEach(
        callback: (value: Value, schema: Schema, map: this) => void,
        thisArg?: unknown
    ): void {
        for (const [schema, value] of this) {
            callback.call(thisArg, value, schema, this)
        }
    }
}
