import { TsEmitter } from "@lib"
import { ZsWorld } from "@zenesis/schema"
import { z } from "zod"

const world = ZsWorld.create("example")
const first = world
    .file(function* () {
        yield this.class(function* () {
            yield this.property(z.string()).Declare("value")
            yield this.property(z.number()).Declare("value2")
        }).Declare("Hello")
    })
    .Declare("hello.ts")

world
    .file(function* () {
        yield this.class(function* () {
            yield this.classConstructor(z.tuple([z.string(), z.number()])).Declare()
            yield this.method([z.function({ input: [z.string()], output: z.string() })]).Declare(
                "hello"
            )
            yield this.indexer(z.string(), z.number()).Declare()
        }).Declare("Goodbye")
        yield this.interface(function* () {
            yield this.property(z.string()).Declare("value")
            yield this.property(first.Hello).Declare("value2")
        }).Declare("Iface1")
    })
    .Declare("hello2.ts")

new TsEmitter({ root: "out" })._generateWorld(world)
