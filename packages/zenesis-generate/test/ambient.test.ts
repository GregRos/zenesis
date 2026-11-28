import { TsSourceBuilder, ZsWorld } from "@lib"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { jest } from "@jest/globals"
import { z } from "zod"
import "./ts-text.js"

it("translates ambient types to plain type references without resolving them", () => {
    const missing = jest.fn(() => {
        throw new Error("unexpected reference")
    })
    const context = new TypeExprContext(NodeMap.create(missing))
    const thing = ZsWorld.create("root").ambient("Thing")
    expect(context.recurse(thing)).toBeTs("Thing")
    expect(context.recurse(z.array(thing.make(z.string(), z.number())))).toBeTs(
        "Thing<string, number>[]"
    )
    expect(missing).not.toHaveBeenCalled()
})

it("references ambient types in files without importing them", () => {
    const world = ZsWorld.create("root")
    const thing = world.ambient("Thing")
    const file = world
        .file(function* () {
            yield this.typeAlias(() => z.object({ value: thing })).Declare("Holder")
            yield this.interface(function* () {})
                .extends(thing)
                .Declare("Extended")
        })
        .Declare("holder.ts")
    const blueprint = new TsSourceBuilder({ root: "/" })._buildBlueprint(file)
    expect(blueprint.imports.size).toBe(0)
    expect(blueprint.declarations.get("Holder")).toBeTs(
        "export declare type Holder = { value: Thing }",
        "statement"
    )
    expect(blueprint.declarations.get("Extended")).toBeTs(
        "export declare interface Extended extends Thing {}",
        "statement"
    )
})
