import type { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { SchemaMap } from "./schema-map.js"
import type { ZsDeclarable } from "./unions.js"

export class SchemaSet<Schema extends { def: { id: string | number } }>
    implements Iterable<Schema>
{
    private readonly _map = new SchemaMap<Schema, undefined>()

    constructor(schemas?: Iterable<Schema>) {
        if (schemas) {
            for (const schema of schemas) {
                this.add(schema)
            }
        }
    }

    get size(): number {
        return this._map.size
    }

    has(schema: Schema): boolean {
        return this._map.has(schema)
    }

    add(schema: Schema): this {
        this._map.set(schema, undefined)
        return this
    }

    delete(schema: Schema): boolean {
        return this._map.delete(schema)
    }

    clear(): void {
        this._map.clear()
    }

    keys(): IterableIterator<Schema> {
        return this.values()
    }

    values(): IterableIterator<Schema> {
        return this._map.keys()
    }

    *entries(): IterableIterator<[Schema, Schema]> {
        for (const schema of this) {
            yield [schema, schema]
        }
    }

    [Symbol.iterator](): IterableIterator<Schema> {
        return this.values()
    }

    forEach(
        callback: (value: Schema, key: Schema, set: this) => void,
        thisArg?: unknown
    ): void {
        for (const schema of this) {
            callback.call(thisArg, schema, schema, this)
        }
    }
}
