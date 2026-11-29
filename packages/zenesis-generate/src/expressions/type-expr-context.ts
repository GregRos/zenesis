import {
    TypeReferenceNode,
    type PropertySignatureDeclaration,
    type TypeNode
} from "@typescript/native/ast"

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
import { extractModifiers, type ExtractedType } from "../utils/extract-modifiers.js"
import { _createExactOptional } from "../utils/create-nodes.js"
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
            const extracted = extractModifiers(schema, "optional", "readonly")
            return tf.createPropertySignatureDeclaration(
                extracted.readonly && [extracted.readonly],
                _createPropertyName(name),
                extracted.optional,
                this.convertPropertyType(extracted),
                tf.createOmittedExpression()
            )
        })
    }

    /**
     * A property's type once its modifiers are extracted: `T`, or `T | undefined` for
     * `.optional()`.
     */
    convertPropertyType({ innerType, addsUndefined }: ExtractedType): TypeNode {
        const type = this.recurse(innerType)
        return addsUndefined ? _createExactOptional(type) : type
    }

    set(node: ZsReferableTypeLike, type: TypeReferenceNode): TypeExprContext {
        return new TypeExprContext(this._refs.set(node, type))
    }
}
