import { SchemaMap, SchemaSet } from "@lib"

type IdOnlySchema = {
    readonly def: {
        readonly type: string
        readonly id: number
    }
}

// @ts-expect-error An ID-shaped object is not a ZsDeclarable.
type IdOnlyMap = SchemaMap<IdOnlySchema, string>

// @ts-expect-error An ID-shaped object is not a ZsDeclarable.
type IdOnlySet = SchemaSet<IdOnlySchema>
