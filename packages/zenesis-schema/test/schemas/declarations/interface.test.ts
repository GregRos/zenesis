import {
    ZsMemberBody,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsFunction,
    ZsImplements,
    ZsInterface,
    ZsTypeKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const parent = ZsInterface.create(
    "Identified",
    ZsMemberBody.create(() => [ZsDeclProperty.create("id", z.number())])
)
const fn = ZsFunction.create(z.string()).returns(z.number())
const body = ZsMemberBody.create(() => [
    ZsImplements.create(parent, "extends"),
    ZsDeclProperty.create("name", z.string()),
    ZsDeclProperty.create("enabled", z.boolean().optional()),
    ZsDeclProperty.create("callback", fn),
    ZsDeclMethod.create("run", [fn])
])
const declaration = ZsInterface.create("Contract", body)

it("creates an interface with its member body", () => {
    expect(declaration).toBeInstanceOf(ZsInterface)
    expect(declaration).toMatchObject({
        name: "Contract",
        body,
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsInterface,
            name: "Contract",
            body
        }
    })
})

it("validates combined own and inherited members", () => {
    const parsed = declaration.parse({
        id: 1,
        name: "Ada",
        enabled: true,
        callback: (value: string) => value.length,
        run: (value: string) => value.length
    })
    expect(parsed).toMatchObject({ id: 1, name: "Ada", enabled: true })
    expect(parsed.run("hello")).toBe(5)
    expect(parsed.callback("hi")).toBe(2)
    expect(
        declaration.safeParse({ id: 1, name: "Ada", run: 1, callback: 1 })
    ).toMatchObject({ success: false })
    expect(
        declaration.safeParse({
            name: "Ada",
            run: (value: string) => value.length,
            callback: (value: string) => value.length
        })
    ).toMatchObject({ success: false })
})

declare.it("infers the full interface output and body schema", expect => {
    type Contract = {
        id: number
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(zs_type_of(declaration)).to_equal(type<Contract>)
    expect(zs_type_of(body.schema)).to_equal(type<Contract>)
})
