import { ZsStruct } from "@lib"

it("exposes its definition as def", () => {
    const definition = { name: "field" }
    class StructuralNode extends ZsStruct<typeof definition> {}
    const node = new StructuralNode(definition)

    expect(node.def).toEqual(definition)
})
