import { getParamInfo } from "@lib/utils/get-param-info"

it.each([
    {
        name: "explicit name and description",
        metadata: { name: "value", description: "other: full description" },
        expected: { name: "value", description: "other: full description" }
    },
    {
        name: "explicit name without a description",
        metadata: { name: "value" },
        expected: { name: "value", description: undefined }
    },
    {
        name: "description containing a name and description",
        metadata: { description: "value: full description" },
        expected: { name: "value", description: "full description" }
    },
    {
        name: "description containing only a name",
        metadata: { description: "value" },
        expected: { name: "value", description: undefined }
    },
    {
        name: "description without a parameter prefix",
        metadata: { description: "(full description)" },
        expected: { name: "arg3", description: "(full description)" }
    },
    {
        name: "empty description",
        metadata: { description: "" },
        expected: { name: "arg3", description: undefined }
    },
    {
        name: "unrelated metadata",
        metadata: { title: "Value" },
        expected: { name: "arg3", description: undefined }
    },
    {
        name: "missing metadata",
        metadata: undefined,
        expected: { name: "arg3", description: undefined }
    }
])("resolves parameter info from $name", ({ metadata, expected }) => {
    expect(getParamInfo(3, metadata)).toStrictEqual(expected)
})

it("rejects non-string parameter names in metadata", () => {
    expect(() => getParamInfo(0, { name: 42 })).toThrow(
        "Parameter metadata name must be a string"
    )
})
