export abstract class ZsStruct<Def> {
    readonly def: Def

    constructor(def: Def, freeze = true) {
        this.def = { ...def }
        if (freeze) {
            Object.freeze(this.def)
        }
        Object.defineProperty(this, "def", {
            writable: false,
            configurable: false
        })
    }
}
