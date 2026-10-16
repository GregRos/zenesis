import {
    SyntaxKind,
    TokenFlags,
    TypeNode,
    type KeywordExpression
} from "typescript/ast"

import {
    AnyTypeKind,
    ZsFunction,
    ZsTypeKind,
    ZsTypeNodeTable
} from "@zenesis/schema"
import { extractModifiers } from "../utils/extract-modifiers"
import { tf } from "../utils/tf"
import { getOptional, getReadonly } from "../utils/tokens"
import { ZsTsTable } from "./table"
import { TypeExprContext } from "./type-expr-context"

function getBoolean(
    value: boolean | undefined
): KeywordExpression<SyntaxKind.TrueKeyword | SyntaxKind.FalseKeyword> {
    if (value) {
        return tf.createKeywordExpression(SyntaxKind.TrueKeyword)
    }
    return tf.createKeywordExpression(SyntaxKind.FalseKeyword)
}
function getLiteralNode(value: any) {
    switch (typeof value) {
        case "string":
            return tf.createStringLiteral(value, TokenFlags.None)
        case "number":
            return value < 0
                ? tf.createPrefixUnaryExpression(
                      SyntaxKind.MinusToken,
                      tf.createNumericLiteral(`${-value}`, TokenFlags.None)
                  )
                : tf.createNumericLiteral(`${value}`, TokenFlags.None)
        case "bigint":
            return value < 0n
                ? tf.createPrefixUnaryExpression(
                      SyntaxKind.MinusToken,
                      tf.createBigIntLiteral(`${-value}n`, TokenFlags.None)
                  )
                : tf.createBigIntLiteral(`${value}n`, TokenFlags.None)
        case "boolean":
            return getBoolean(value)
        case "object":
            if (value === null) {
                return tf.createKeywordExpression(SyntaxKind.NullKeyword)
            }
            throw new Error("Unsupported literal value")
        default:
            throw new Error(`Unsupported literal value: ${String(value)}`)
    }
}

export const cases: {
    [Kind in keyof ZsTsTable]: (
        this: TypeExprContext,
        node: ZsTypeNodeTable[Kind]
    ) => ZsTsTable[Kind]
} = {
    [ZsTypeKind.ZsThis](node) {
        return tf.createThisTypeNode()
    },
    [ZsTypeKind.ZsEnum](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsForeignImport](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZodEnum](node) {
        // Turn this node into a union of literal types
        const members = node.options.map(value => {
            const literalNode = getLiteralNode(value)
            return tf.createLiteralTypeNode(literalNode)
        })
        return tf.createUnionTypeNode(members)
    },
    [AnyTypeKind.ZodPipeline](node) {
        throw new Error("Pipelines are not supported")
    },
    [AnyTypeKind.ZodTransform](node) {
        throw new Error("Transforms are not supported")
    },
    [AnyTypeKind.ZodLiteral](node) {
        const members = node._def.values.map(value =>
            value === undefined
                ? tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
                : tf.createLiteralTypeNode(getLiteralNode(value))
        )
        return members.length === 1
            ? members[0]
            : tf.createUnionTypeNode(members)
    },
    [AnyTypeKind.ZodNull](node) {
        return tf.createLiteralTypeNode(
            tf.createKeywordExpression(SyntaxKind.NullKeyword)
        )
    },
    [AnyTypeKind.ZodNaN](node) {
        return tf.createLiteralTypeNode(
            tf.createNumericLiteral("NaN", TokenFlags.None)
        )
    },
    [AnyTypeKind.ZodUndefined](node) {
        return tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
    },
    [AnyTypeKind.ZodBoolean](node) {
        return tf.createKeywordTypeNode(SyntaxKind.BooleanKeyword)
    },
    [AnyTypeKind.ZodString](node) {
        return tf.createKeywordTypeNode(SyntaxKind.StringKeyword)
    },
    [AnyTypeKind.ZodNumber](node) {
        return tf.createKeywordTypeNode(SyntaxKind.NumberKeyword)
    },
    [AnyTypeKind.ZodBigInt](node) {
        return tf.createKeywordTypeNode(SyntaxKind.BigIntKeyword)
    },
    [AnyTypeKind.ZodDate](node) {
        return tf.createTypeReferenceNode(
            tf.createIdentifier("Date"),
            undefined
        )
    },
    [AnyTypeKind.ZodAny](node) {
        return tf.createKeywordTypeNode(SyntaxKind.AnyKeyword)
    },
    [AnyTypeKind.ZodUnknown](node) {
        return tf.createKeywordTypeNode(SyntaxKind.UnknownKeyword)
    },
    [AnyTypeKind.ZodVoid](node) {
        return tf.createKeywordTypeNode(SyntaxKind.VoidKeyword)
    },
    [AnyTypeKind.ZodNever](node) {
        return tf.createKeywordTypeNode(SyntaxKind.NeverKeyword)
    },
    [AnyTypeKind.ZodSymbol](node) {
        return tf.createKeywordTypeNode(SyntaxKind.SymbolKeyword)
    },
    [AnyTypeKind.ZodArray](node) {
        return tf.createArrayTypeNode(this.recurse(node.element))
    },
    [AnyTypeKind.ZodMap](node) {
        return tf.createTypeReferenceNode(tf.createIdentifier("Map"), [
            this.recurse(node._def.keyType),
            this.recurse(node._def.valueType)
        ])
    },
    [AnyTypeKind.ZodSet](node) {
        return tf.createTypeReferenceNode(tf.createIdentifier("Set"), [
            this.recurse(node._def.valueType)
        ])
    },
    [AnyTypeKind.ZodRecord](node) {
        const record = tf.createTypeReferenceNode(
            tf.createIdentifier("Record"),
            [this.recurse(node._def.keyType), this.recurse(node._def.valueType)]
        )
        return node._def.partial
            ? tf.createTypeReferenceNode(tf.createIdentifier("Partial"), [
                  record
              ])
            : record
    },
    [AnyTypeKind.ZodTuple](node) {
        const members = node._def.items.map((item): TypeNode => {
            const { innerType, optional } = extractModifiers(
                item,
                "ZodOptional"
            )
            const recursed = this.recurse(innerType)
            return optional ? tf.createOptionalTypeNode(recursed) : recursed
        })
        if (node._def.rest) {
            members.push(
                tf.createRestTypeNode(
                    tf.createArrayTypeNode(this.recurse(node._def.rest))
                )
            )
        }
        return tf.createTupleTypeNode(members)
    },
    [AnyTypeKind.ZodUnion](node) {
        return tf.createUnionTypeNode(
            node._def.options.map(option => this.recurse(option))
        )
    },
    [AnyTypeKind.ZodIntersection](node) {
        return tf.createIntersectionTypeNode([
            this.recurse(node._def.left),
            this.recurse(node._def.right)
        ])
    },
    [AnyTypeKind.ZodNullable](node) {
        return tf.createUnionTypeNode([
            this.recurse(node._def.innerType),
            tf.createLiteralTypeNode(
                tf.createKeywordExpression(SyntaxKind.NullKeyword)
            )
        ])
    },
    [AnyTypeKind.ZodDefault](node) {
        return this.recurse(node._def.innerType)
    },
    [AnyTypeKind.ZodPrefault](node) {
        return this.recurse(node._def.innerType)
    },
    [AnyTypeKind.ZodNonOptional](node) {
        throw new Error(
            "Nonoptional wrappers are not supported in type generation"
        )
    },
    [AnyTypeKind.ZodExactOptional](node) {
        return tf.createUnionTypeNode([
            this.recurse(node._def.innerType),
            tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
        ])
    },
    [AnyTypeKind.ZodPromise](node) {
        return tf.createTypeReferenceNode(tf.createIdentifier("Promise"), [
            this.recurse(node.unwrap())
        ])
    },
    [AnyTypeKind.ZodCatch](node) {
        return this.recurse(node._def.innerType)
    },

    [AnyTypeKind.ZsClass](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsInterface](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsTypeAlias](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsTypeArg](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsMappingKeyRef](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsKeyof](node) {
        return tf.createTypeOperatorNode(
            SyntaxKind.KeyOfKeyword,
            this.recurse(node._def.of)
        )
    },

    [AnyTypeKind.ZodLazy](node) {
        return this.recurse(node._def.getter())
    },

    [AnyTypeKind.ZsLookup](node) {
        const targetType = this.recurse(node._def.target)
        const indexType = this.recurse(node._def.index)
        return tf.createIndexedAccessTypeNode(targetType, indexType)
    },
    [AnyTypeKind.ZodFunction](zodFunctionNode) {
        const zodFunction = zodFunctionNode._def
        const zsFunction = new ZsFunction({
            type: AnyTypeKind.ZsFunction,
            args: zodFunction.input,
            returns: zodFunction.output
        })
        return this.recurse(zsFunction)
    },
    [AnyTypeKind.ZsOverloads](node) {
        const memberCtx = this.createMemberContext()

        // We're going to convert this into a callable with multiple signatures
        // Parents will unpack it and do with the contents whatever they want.
        const sigs = memberCtx.convertOverloadsToSomethings(
            node,
            tf.createCallSignatureDeclaration
        )
        return tf.createTypeLiteralNode(sigs)
    },
    [AnyTypeKind.ZsFunction](node) {
        const memberCtx = this.createMemberContext()
        const func = memberCtx.convertZsFunctionToSomething(
            node,
            tf.createFunctionTypeNode
        )
        return func
    },
    [AnyTypeKind.ZodObject](node) {
        const members = node.shape
        const properties = this.convertZodShape(members)
        return tf.createTypeLiteralNode(properties)
    },
    [AnyTypeKind.ZodOptional](node) {
        // convert to T | undefined
        const innerType = this.recurse(node._def.innerType)
        return tf.createUnionTypeNode([
            innerType,
            tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
        ])
    },
    [AnyTypeKind.ZodReadonly](node) {
        // TODO: take care of nested readonlies
        const innerType = this.recurse(node._def.innerType)
        // Instantiate Readonly
        return tf.createTypeReferenceNode(tf.createIdentifier("Readonly"), [
            innerType
        ])
    },
    [AnyTypeKind.ZsMapped](node) {
        const typeVar = node._def.var
        const typeParamRef = tf.createTypeReferenceNode(
            tf.createIdentifier(typeVar._def.name),
            undefined
        )
        const nested = this.set(typeVar, typeParamRef)

        const constraintType = nested.recurse(typeVar._def.in)
        const nameType = nested.recurse(node._def.keyType)
        const valueType = nested.recurse(node._def.value)

        const typeParameter = tf.createTypeParameterDeclaration(
            undefined,
            tf.createIdentifier(typeVar._def.name),
            constraintType
        )
        return tf.createMappedTypeNode(
            getReadonly(node._def.modifiers.readonly),
            typeParameter,
            nameType,
            getOptional(node._def.modifiers.optional),
            valueType,
            undefined
        )
    },
    [AnyTypeKind.ZsIf](node) {
        return tf.createConditionalTypeNode(
            this.recurse(node._def.subject),
            this.recurse(node._def.extends),
            this.recurse(node._def.then),
            this.recurse(node._def.else)
        )
    },
    [AnyTypeKind.ZsGenericFunction](node) {
        const memberCtx = this.createMemberContext()
        const func = memberCtx.convertZsFunctionToSomething(
            node,
            tf.createFunctionTypeNode
        )
        return func
    }
}
