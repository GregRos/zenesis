import { TsEmitter } from "@zenesis/generate"
import { ZsFunction, ZsThis, ZsWorld } from "@zenesis/schema"
import { z } from "zod"

const world = ZsWorld.create("hello-world")
const hello = world
    .file(function* () {
        // Declarations stay local to the file unless they are yielded.
        this.interface(function* () {
            yield this.property(z.string()).Declare("value")
            yield this.property(z.string()).Declare("value2")
        }).Declare("Iface1")

        yield this.class(function* () {
            yield this.property(this.self).Declare("self")
            yield this.property(ZsThis.create()).Declare("thisType")
            yield this.method([ZsFunction.create(z.string()).returns(z.string())]).Declare("hello")
        }).Declare("Hello")

        yield this.forall("A", "B")
            .where("A", A => A.extends(z.string()))
            .where("B", (B, args) => B.extends(args.A))
            .class(function* ({ A }) {
                yield this.property(
                    this.self.make(z.literal("a").or(z.literal("b")), z.literal("a"))
                ).Declare("x")
                yield this.property(A).Declare("a")
            })
            .Declare("Hello2")
    })
    .Declare("hello.ts")

const made = hello.body.pull("Hello2").make(z.literal("a").or(z.literal("b")), z.literal("a"))
export type Hello2Instance = z.infer<typeof made>

world
    .file(function* () {
        this.class(function* () {
            yield this.classConstructor(z.tuple([z.string(), z.number()])).Declare()
            yield this.method([ZsFunction.create(z.string()).returns(z.string())]).Declare("hello")
            yield this.indexer(z.string(), z.number()).Declare()
        }).Declare("Goodbye")

        yield this.interface(function* () {
            yield this.property(z.string()).Declare("value")
            yield this.property(hello.proxy.Hello).Declare("value2")
        }).Declare("Iface1")
    })
    .Declare("hello2.ts")

new TsEmitter({ root: "out" })._generateWorld(world)
