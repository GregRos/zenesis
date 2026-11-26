import { SchemaMap, SchemaSet } from "@lib"

type IdOnlySchema = {
    readonly id: string
}

type IdOnlyMap = SchemaMap<IdOnlySchema, string>

type IdOnlySet = SchemaSet<IdOnlySchema>
