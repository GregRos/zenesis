import { jest } from "@jest/globals"
import { z } from "zod"
import {
    REGISTER,
    type ZsOwner,
    OriginContextTracker,
    ZsMemberProvider,
    ZsMemberKind,
    ZsConstructor,
    ZsIndexer,
    ZsProperty,
    ZsFunction,
    DeclarationFactory,
    ZsDeclarationProvider
} from "@lib"
function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

it("builds and caches a strict schema with optional properties and safe field names", () => {
    const produce = jest.fn(function* () {
        yield ZsProperty.create(z.string()).Declare("name")
        yield ZsProperty.create(z.number()).optional().Declare("count")
        yield ZsProperty.create(z.string()).optional().Declare("constructor")
        yield ZsProperty.create(z.string()).optional().Declare("__proto__")
        yield ZsConstructor.create(z.tuple([])).Declare()
    })
    const body = ZsMemberProvider.create(produce).provide({ id: "parent" })
    expect(produce).not.toHaveBeenCalled()
    const schema = body.resolveValidator()
    expect(body.resolveValidator()).toBe(schema)
    expect(produce).toHaveBeenCalledTimes(1)
    expect(schema.parse({ name: "test", constructor: "valid" })).toEqual({
        name: "test",
        constructor: "valid"
    })
    expect(schema.safeParse({ name: "test", count: "bad" })).toMatchObject({ success: false })
    expect(schema.safeParse({})).toMatchObject({ success: false })
    expect(schema.safeParse({ name: "test", extra: true })).toMatchObject({ success: false })
    const input = JSON.parse('{"name":"test","__proto__":"valid","constructor":"valid"}')
    expect(schema.safeParse(input)).toMatchObject({ success: true })
})

it("allows several unnamed members but rejects double yields and foreign members", () => {
    const unnamed = ZsMemberProvider.create(function* () {
        yield ZsIndexer.create(z.string(), z.number()).Declare()
        yield ZsIndexer.create(z.string(), z.string()).Declare()
    })
    expect([...unnamed.provide({ id: "parent" })]).toHaveLength(2)
    const repeated = ZsMemberProvider.create(function* () {
        const member = ZsProperty.create(z.string()).Declare("same")
        yield member
        yield new ZsProperty({ ...member.def })
    })
    expect(() => [...repeated.provide({ id: "parent" })]).toThrow(
        'Member "parent.same" was yielded more than once'
    )
    const foreignMember = ZsProperty.create(z.string()).Declare("foreign", outerOwner())
    const foreign = ZsMemberProvider.create(() => [foreignMember])
    expect(() => [...foreign.provide({ id: "parent" })]).toThrow("belongs to a different owner")
})

describe("unnamed member IDs", () => {
    const factory = new DeclarationFactory({ [REGISTER]: () => "0" })
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const declarations = {
        [ZsMemberKind.CallSignature]: () =>
            factory.interface(function* () {
                yield this.property(z.string()).Declare("name")
                yield this.call([fn]).Declare()
            }),
        [ZsMemberKind.ConstructSignature]: () =>
            factory.interface(function* () {
                yield this.property(z.string()).Declare("name")
                yield this.construct([fn]).Declare()
            }),
        [ZsMemberKind.Indexer]: () =>
            factory.interface(function* () {
                yield this.property(z.string()).Declare("name")
                yield this.indexer(z.string(), z.string()).Declare()
            })
    }

    it.each(Object.keys(declarations) as (keyof typeof declarations)[])(
        "gives %s members an ID from their kind and position in the body",
        kind => {
            const contract = declarations[kind]().Declare("Contract")
            expect([...contract.members].map(member => member.id)).toEqual(["0.name", `${kind}_1`])
        }
    )
})

// Unnamed member IDs aren't prefixed with the parent, so they repeat across bodies.
it("numbers unnamed members within their body, so their IDs repeat across bodies", () => {
    const factory = new DeclarationFactory({ [REGISTER]: () => "0" })
    const [first, second] = ["First", "Second"].map(name =>
        factory
            .class(function* () {
                yield this.classConstructor(z.tuple([])).Declare()
            })
            .Declare(name)
    )
    const [firstConstructor] = first.members
    const [secondConstructor] = second.members
    expect(firstConstructor.id).toBe(`${ZsMemberKind.Constructor}_0`)
    expect(secondConstructor.id).toBe(firstConstructor.id)
    expect(secondConstructor).not.toBe(firstConstructor)
})

it("derives member IDs from the declaration that owns the body", () => {
    const provider = ZsDeclarationProvider.create(({ owner }) => {
        const factory = new DeclarationFactory(owner)
        return [
            factory
                .interface(function* () {
                    expect(this.self.id).toBe("root:Contract")
                    yield this.property(z.string()).Declare("name")
                })
                .Declare("Contract"),
            factory
                .forall("T")
                .interface(function* ({ T }) {
                    expect(this.self.id).toBe("root:Container")
                    yield this.property(T).Declare("value")
                })
                .Declare("Container")
        ]
    })
    const result = provider.provide({ id: "root" })
    const contract = result.pull("Contract")
    const container = result.pull("Container")
    const [property] = contract.members
    const [genericProperty] = container.members
    expect(property.id).toBe("root:Contract.name")
    expect(genericProperty.id).toBe("root:Container.value")
    expect(property.def.owner).not.toBe(contract.def.owner)
    expect(genericProperty.def.owner).not.toBe(property.def.owner)
    expect(OriginContextTracker.current).toBeUndefined()
})
