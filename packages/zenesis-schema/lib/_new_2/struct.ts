export abstract class ZsStruct<Def> {
    readonly def: Def

    constructor(def: Def) {
        this.def = Object.freeze({ ...def })
        Object.defineProperty(this, "def", {
            writable: false,
            configurable: false
        })
    }
}
