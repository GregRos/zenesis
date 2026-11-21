import { SchemaMap, SchemaSet } from "@lib"

type IdOnlySchema = {
    readonly def: {
        readonly type: string
        readonly id: string
    }
}

type IdOnlyMap = SchemaMap<IdOnlySchema, string>

type IdOnlySet = SchemaSet<IdOnlySchema>
