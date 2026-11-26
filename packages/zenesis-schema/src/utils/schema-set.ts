export class SchemaSet<Schema extends { def: { id: string | number } }>
    implements Iterable<Schema>
{
    private readonly _map = new Map<Schema["def"]["id"], Schema>()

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

    get(id: Schema["def"]["id"]): Schema | undefined {
        return this._map.get(id)
    }

    has(schema: Schema): boolean {
        return this._map.has(schema.def.id)
    }

    add(schema: Schema): this {
        if (!this.has(schema)) {
            this._map.set(schema.def.id, schema)
        }
        return this
    }

    delete(schema: Schema): boolean {
        return this._map.delete(schema.def.id)
    }

    clear(): void {
        this._map.clear()
    }

    keys(): IterableIterator<Schema> {
        return this.values()
    }

    values(): IterableIterator<Schema> {
        return this._map.values()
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
