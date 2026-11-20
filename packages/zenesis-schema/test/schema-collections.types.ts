import { SchemaMap, SchemaSet } from "@lib"

type IdOnlySchema = {
    readonly def: {
        readonly type: string
        readonly id: number
    }
}

type IdOnlyMap = SchemaMap<IdOnlySchema, string>

type IdOnlySet = SchemaSet<IdOnlySchema>
