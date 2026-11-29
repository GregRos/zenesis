import { TypeReferenceNode, type PropertySignatureDeclaration } from "@typescript/native/ast"

import {
    getZsType,
    $ZsTypeOf,
    type $ZsMonoLike,
    ZsReferableTypeLike,
    type ZsTypeKind,
    ZodTypeKind
} from "@zenesis/schema"

import { BaseContext } from "../common/context-base.js"
import { MemberContext } from "../members/member-context.js"
import { NodeMap } from "../utils/node-map.js"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { tf } from "../utils/tf.js"
import { _createPropertyName } from "../utils/create-property-name.js"
import { zodCases } from "./zod-cases.js"
import { ZodTsTable, ZsTsTable } from "./table.js"
import { zsCases } from "./zs-cases.js"
import { ZsAstExpr } from "../schemas/ast-expr.js"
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

    recurse<Node extends $ZsMonoLike>(node: Node): TypeExprResult<$ZsTypeOf<Node>> {
        if (node instanceof ZsAstExpr) {
            return node.ast as any
        }
        const kind = getZsType(node)
        const cases =
            node.def.type === "custom" && "zsType" in node.def && node.def.zsType
                ? zsCases
                : zodCases
        if (kind in cases) {
            const entered = this.create(this._refs.enter(node, kind))
            return (cases as any)[kind].call(entered, node) as any
        }
        throw new Error(`Node type not handled: ${kind}`)
    }

    createMemberContext() {
        return new MemberContext(this._refs)
    }

    convertZodShape(shape: Record<string, $ZsMonoLike>) {
        return Object.entries(shape).map(([name, schema]) => {
            const { optional, readonly, innerType } = extractModifiers(
                schema,
                "optional",
                "readonly"
            )
            return tf.createPropertySignatureDeclaration(
                readonly && [readonly],
                _createPropertyName(name),
                optional,
                this.recurse(innerType),
                tf.createOmittedExpression()
            )
        })
    }

    set(node: ZsReferableTypeLike, type: TypeReferenceNode): TypeExprContext {
        return new TypeExprContext(this._refs.set(node, type))
    }
}
