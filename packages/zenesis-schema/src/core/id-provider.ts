export class IdProvider {
    private _counter = 0

    next(): number {
        return this._counter++
    }
}

export const declarationIds = new IdProvider()
