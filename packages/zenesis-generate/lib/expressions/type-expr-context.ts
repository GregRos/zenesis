import {
    TypeReferenceNode,
    type MethodSignatureDeclaration,
    type PropertySignatureDeclaration
} from "typescript/ast"

import {
    getTypeKind,
    ZodKindOf,
    ZodKindedAny,
    ZsProperty,
    ZsReferableTypeLike
} from "@zenesis/schema"

import { BaseContext } from "../common/context-base"
import { MemberContext } from "../members/member-context"
import { NodeMap } from "../utils/node-map"
import { cases } from "./cases"
import { ZsTsTable } from "./table"

export class TypeExprContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeExprContext(refs) as this
    }

    get(node: ZsReferableTypeLike) {
        return this._refs.get(node)
    }

    recurse<Node extends ZodKindedAny>(
        node: Node
    ): ZodKindOf<Node> extends keyof ZsTsTable
        ? ZsTsTable[ZodKindOf<Node>]
        : ZsTsTable[keyof ZsTsTable] {
        const kind = getTypeKind(node)
        if (kind in cases) {
            return (cases as any)[kind].call(this, node) as any
        }
        throw new Error(`Node type not handled: ${kind}`)
    }

    createMemberContext() {
        return new MemberContext(this._refs)
    }

    convertZodShape(shape: Record<string, ZodKindedAny>) {
        const memberContext = this.createMemberContext()
        return Object.entries(shape).flatMap(
            ([name, schema]): (
                | MethodSignatureDeclaration
                | PropertySignatureDeclaration
            )[] => {
                const member = ZsProperty.create(name, schema)
                return memberContext.convert(member)
            }
        )
    }

    set(node: ZsReferableTypeLike, type: TypeReferenceNode): TypeExprContext {
        return new TypeExprContext(this._refs.set(node, type))
    }
}
