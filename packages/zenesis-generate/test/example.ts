import { TsEmitter, zs } from "../lib/index.js"
const W = zs.World("example")

const f1 = W.File("hello", function* () {
    const cl1 = this.Class("Hello", function* () {
        yield this.Property("value", zs.string())
        yield this.Property("value2", zs.number())
    })
    yield cl1
})

W.File("hello2", function* () {
    const cl1 = this.Class("Goodbye", function* () {
        yield this.Constructor(zs.tuple([zs.string(), zs.number()]))
        const m = this.Method("hello", [
            zs.function(zs.string()).returns(zs.string())
        ])
        yield this.Indexer(zs.string().optional(), zs.number())
        yield m
    })

    yield cl1
    yield this.Interface("Iface1", function* () {
        yield this.Property("value", zs.string())
        yield this.Property("value2", f1.Hello)
    })
})

new TsEmitter({ root: "out" })._generateWorld(W)
