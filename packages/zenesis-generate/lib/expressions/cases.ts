import { SyntaxKind, TypeNode } from "@typescript/native/ast"

import { AnyTypeKind, ZsTypeKind, ZsTypeNodeTable } from "@zenesis/schema"
import {
    _createAmbientTypeNode,
    _createMapNode,
    _createPromiseNode,
    _createReadonlyNode,
    _createRecord,
    _createSetNode
} from "../utils/create-ambient-type.js"
import { _createLiteralNode } from "../utils/create-literal-node.js"
import {
    _createExactOptional,
    _createKeyOfNode,
    _createMappedTypeNode,
    _createNullable,
    _createTupleItem,
    _createTupleRest
} from "../utils/create-nodes.js"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { tf } from "../utils/tf.js"
import { zodToZsFunction } from "../utils/zod-to-zs-function.js"
import { ZsTsTable } from "./table.js"
import { TypeExprContext } from "./type-expr-context.js"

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
    [ZsTypeKind.ZsExternalImport](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsInstantiation](node) {
        const generic = this.get(node.def.generic)
        const typeArgs = node.def.typeArgs.map(typeArg => this.recurse(typeArg))
        return tf.createTypeReferenceNode(generic.typeName, typeArgs)
    },
    [AnyTypeKind.ZodEnum](node) {
        return tf.createUnionTypeNode(
            node.options.map(value => _createLiteralNode(value))
        )
    },
    [AnyTypeKind.ZodPipeline](node) {
        throw new Error("Pipelines are not supported")
    },
    [AnyTypeKind.ZodTransform](node) {
        throw new Error("Transforms are not supported")
    },
    [AnyTypeKind.ZodLiteral](node) {
        const members = node.def.values.map(value => _createLiteralNode(value))
        return members.length === 1
            ? members[0]
            : tf.createUnionTypeNode(members)
    },
    [AnyTypeKind.ZodNull](node) {
        return _createLiteralNode(null)
    },
    [AnyTypeKind.ZodNaN](node) {
        return _createLiteralNode(NaN)
    },
    [AnyTypeKind.ZodUndefined](node) {
        return _createLiteralNode(undefined)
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
        return _createAmbientTypeNode("Date")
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
        return _createMapNode(
            this.recurse(node.def.keyType),
            this.recurse(node.def.valueType)
        )
    },
    [AnyTypeKind.ZodSet](node) {
        return _createSetNode(this.recurse(node.def.valueType))
    },
    [AnyTypeKind.ZodRecord](node) {
        return _createRecord(
            this.recurse(node.def.keyType),
            this.recurse(node.def.valueType),
            node.def.partial
        )
    },
    [AnyTypeKind.ZodTuple](node) {
        const members = node.def.items.map((item): TypeNode => {
            const { innerType, optional } = extractModifiers(item, "optional")
            const recursed = this.recurse(innerType)
            return _createTupleItem(recursed, optional)
        })
        if (node.def.rest) {
            members.push(_createTupleRest(this.recurse(node.def.rest)))
        }
        return tf.createTupleTypeNode(members)
    },
    [AnyTypeKind.ZodUnion](node) {
        return tf.createUnionTypeNode(
            node.def.options.map(option => this.recurse(option))
        )
    },
    [AnyTypeKind.ZodIntersection](node) {
        return tf.createIntersectionTypeNode([
            this.recurse(node.def.left),
            this.recurse(node.def.right)
        ])
    },
    [AnyTypeKind.ZodNullable](node) {
        return _createNullable(this.recurse(node.def.innerType))
    },
    [AnyTypeKind.ZodDefault](node) {
        return this.recurse(node.def.innerType)
    },
    [AnyTypeKind.ZodPrefault](node) {
        return this.recurse(node.def.innerType)
    },
    [AnyTypeKind.ZodNonOptional](node) {
        throw new Error(
            "Nonoptional wrappers are not supported in type generation"
        )
    },
    [AnyTypeKind.ZodExactOptional](node) {
        return _createExactOptional(this.recurse(node.def.innerType))
    },
    [AnyTypeKind.ZodPromise](node) {
        return _createPromiseNode(this.recurse(node.unwrap()))
    },
    [AnyTypeKind.ZodCatch](node) {
        return this.recurse(node.def.innerType)
    },

    [AnyTypeKind.ZsClass](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsInterface](node) {
        return this.get(node)
    },
    [AnyTypeKind.TypeAlias](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsTypeArg](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsMappingKeyRef](node) {
        return this.get(node)
    },
    [AnyTypeKind.ZsKeyof](node) {
        return _createKeyOfNode(this.recurse(node.def.of))
    },

    [AnyTypeKind.ZodLazy](node) {
        return this.recurse(node.def.getter())
    },

    [AnyTypeKind.ZsLookup](node) {
        const targetType = this.recurse(node.def.target)
        const indexType = this.recurse(node.def.index)
        return tf.createIndexedAccessTypeNode(targetType, indexType)
    },
    [AnyTypeKind.ZodFunction](zodFunctionNode) {
        return this.recurse(zodToZsFunction(zodFunctionNode.def))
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
        const innerType = this.recurse(node.def.innerType)
        return tf.createUnionTypeNode([
            innerType,
            _createLiteralNode(undefined)
        ])
    },
    [AnyTypeKind.ZodReadonly](node) {
        // TODO: take care of nested readonlies
        const innerType = this.recurse(node.def.innerType)
        return _createReadonlyNode(innerType)
    },
    [AnyTypeKind.ZsMapped](node) {
        const typeVar = node.def.var
        const typeParamRef = _createAmbientTypeNode(typeVar.def.name)
        const nested = this.set(typeVar, typeParamRef)

        const constraintType = nested.recurse(typeVar.def.in)
        const nameType = nested.recurse(node.def.keyType)
        const valueType = nested.recurse(node.def.value)

        return _createMappedTypeNode({
            constraintType,
            nameType,
            valueType,
            typeVar,
            modifiers: node.def.modifiers
        })
    },
    [AnyTypeKind.ZsIf](node) {
        return tf.createConditionalTypeNode(
            this.recurse(node.def.subject),
            this.recurse(node.def.extends),
            this.recurse(node.def.then),
            this.recurse(node.def.else)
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
