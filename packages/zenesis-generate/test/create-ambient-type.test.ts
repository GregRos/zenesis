import {
    _createAmbientTypeNode,
    _createMapNode,
    _createPromiseNode,
    _createReadonlyNode,
    _createRecord,
    _createSetNode
} from "@lib/utils/create-ambient-type"
import { tf } from "@lib/utils/tf"
import { SyntaxKind, isTypeReferenceNode } from "@typescript/native/ast"

const key = tf.createTypeReferenceNode(tf.createIdentifier("Key"))
const value = tf.createTypeReferenceNode(tf.createIdentifier("Value"))

it("supports ambient names with omitted or readonly type arguments", () => {
    const date = _createAmbientTypeNode("Date")
    const args = [key, value] as const
    const generic = _createAmbientTypeNode("Collection", args)

    expect(date.typeName).toMatchObject({ text: "Date" })
    expect(date.typeArguments).toBeUndefined()
    expect(generic.typeName).toMatchObject({ text: "Collection" })
    expect(generic.typeArguments?.map(argument => argument)).toEqual([
        key,
        value
    ])
})

it("preserves the key/value argument order in Map nodes", () => {
    const map = _createMapNode(key, value)

    expect(map.typeName).toMatchObject({ text: "Map" })
    expect(map.typeArguments?.map(argument => argument)).toEqual([key, value])
})

it.each([
    { name: "Set", create: _createSetNode },
    { name: "Promise", create: _createPromiseNode },
    { name: "Readonly", create: _createReadonlyNode }
])("wraps a resolved type in $name", ({ name, create }) => {
    const node = create(value)

    expect(node.typeName).toMatchObject({ text: name })
    expect(node.typeArguments).toHaveLength(1)
    expect(node.typeArguments?.[0]).toBe(value)
})

it.each([undefined, false, true])(
    "wraps only partial records in Partial (partial: %p)",
    partial => {
        const node = _createRecord(key, value, partial)
        const record = partial ? node.typeArguments?.[0] : node

        expect(node.typeName).toMatchObject({
            text: partial ? "Partial" : "Record"
        })
        expect(node.typeArguments).toHaveLength(partial ? 1 : 2)
        expect(record).toMatchObject({
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Record" }
        })
        if (record && isTypeReferenceNode(record)) {
            expect(record.typeArguments?.map(argument => argument)).toEqual([
                key,
                value
            ])
        }
    }
)
