import {
    TypeReferenceNode,
    type PropertySignatureDeclaration
} from "@typescript/native/ast"

import {
    getZsType,
    getSchemaKindOf,
    SchemaOf,
    ZsDeclProperty,
    ZsReferableTypeLike,
    type Ref_SchemaKind,
    type ZsTypeKind,
    ZodTypeKind
} from "@zenesis/schema"

import { BaseContext } from "../common/context-base.js"
import { MemberContext } from "../members/member-context.js"
import { NodeMap } from "../utils/node-map.js"
import { zodCases } from "./zod-cases.js"
import { ZodTsTable, ZsTsTable } from "./table.js"
import { zsCases } from "./zs-cases.js"
type ZsTypeNodesByKind = {
    [Kind in keyof ZsTsTable as `${Kind}`]: ZsTsTable[Kind]
}
type ZodTypeNodesByKind = {
    [Kind in keyof ZodTsTable as `${Kind}`]: ZodTsTable[Kind]
}

type TypeExprResult<Kind extends string> = Kind extends keyof ZsTypeNodesByKind
    ? ZsTypeNodesByKind[Kind]
    : Kind extends keyof ZodTypeNodesByKind
      ? ZodTypeNodesByKind[Kind]
      : ZsTsTable[keyof ZsTsTable] | ZodTsTable[keyof ZodTsTable]

export class TypeExprContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeExprContext(refs) as this
    }

    get(node: ZsReferableTypeLike) {
        return this._refs.get(node)
    }

    recurse<Node extends Ref_SchemaKind>(
        node: Node
    ): TypeExprResult<getSchemaKindOf<Node>> {
        const kind = getZsType(node)
        const cases =
            node.def.type === "custom" && node.def.zsType ? zsCases : zodCases
        if (kind in cases) {
            return (cases as any)[kind].call(this, node) as any
        }
        throw new Error(`Node type not handled: ${kind}`)
    }

    createMemberContext() {
        return new MemberContext(this._refs)
    }

    convertZodShape(shape: Record<string, SchemaOf>) {
        const memberContext = this.createMemberContext()
        return Object.entries(shape).flatMap(
            ([name, schema]): PropertySignatureDeclaration[] => {
                const member = ZsDeclProperty.create(name, schema)
                return memberContext.convert(member)
            }
        )
    }

    set(node: ZsReferableTypeLike, type: TypeReferenceNode): TypeExprContext {
        return new TypeExprContext(this._refs.set(node, type))
    }
}
