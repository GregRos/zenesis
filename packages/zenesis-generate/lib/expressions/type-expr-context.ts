import {
    TypeReferenceNode,
    type PropertySignatureDeclaration
} from "@typescript/native/ast"

import {
    getTypeKind,
    getSchemaKindOf,
    SchemaOf,
    ZsDeclProperty,
    ZsReferableTypeLike,
    type Ref_SchemaKind
} from "@zenesis/schema"

import { BaseContext } from "../common/context-base.js"
import { MemberContext } from "../members/member-context.js"
import { NodeMap } from "../utils/node-map.js"
import { cases } from "./cases.js"
import { ZsTsTable } from "./table.js"

type TypeNodesByKind = {
    [Kind in keyof ZsTsTable as `${Kind}`]: ZsTsTable[Kind]
}

export class TypeExprContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeExprContext(refs) as this
    }

    get(node: ZsReferableTypeLike) {
        return this._refs.get(node)
    }

    recurse<Node extends Ref_SchemaKind>(
        node: Node
    ): getSchemaKindOf<Node> extends keyof TypeNodesByKind
        ? TypeNodesByKind[getSchemaKindOf<Node>]
        : TypeNodesByKind[keyof TypeNodesByKind] {
        const kind = getTypeKind(node)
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
