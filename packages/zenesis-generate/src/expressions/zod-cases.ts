import { SyntaxKind, TypeNode } from "@typescript/native/ast"
import { z } from "zod"

import {
    $ZsMonoLike,
    ZodTypeKind,
    ZsTypeKind,
    ZodTypeNodeTable,
    ZsTypeNodeTable,
    getZsType,
    zenesisError
} from "@zenesis/schema"
import {
    _createAmbientTypeNode,
    _createMapNode,
    _createNonOptionalNode,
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
    _createStringIndexSignature,
    _createTemplateLiteral,
    _TemplatePart,
    _createTupleItem,
    _createTupleRest
} from "../utils/create-nodes.js"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { tf } from "../utils/tf.js"
import { zodToZsFunction } from "../utils/zod-to-zs-function.js"
import { ZodTsTable, ZsTsTable } from "./table.js"
import { TypeExprContext } from "./type-expr-context.js"

export const zodCases: {
    [Kind in keyof ZodTsTable]: (
        this: TypeExprContext,
        node: ZodTypeNodeTable[Kind]
    ) => ZodTsTable[Kind]
} = {
    [ZodTypeKind.ZodEnum](node) {
        return tf.createUnionTypeNode(node.options.map(value => _createLiteralNode(value)))
    },
    [ZodTypeKind.ZodPipeline](node) {
        const isTransform = (schema: unknown) =>
            (schema as $ZsMonoLike).def.type === ZodTypeKind.ZodTransform
        const kind = node.def.transform
            ? "z.codec()"
            : isTransform(node.def.out)
              ? ".transform()"
              : isTransform(node.def.in)
                ? "z.preprocess()"
                : ".pipe()"
        return zenesisError({
            code: "expression/unsupported-pipeline",
            message:
                `Cannot generate a type for a Zod pipeline (created by ${kind}). ` +
                "A pipeline has separate input and output types, and zenesis emits one type per schema. " +
                "Use a schema without .pipe(), .transform(), z.preprocess() or z.codec() " +
                "that describes the type you want to emit."
        })
    },
    [ZodTypeKind.ZodTransform](node) {
        return zenesisError({
            code: "expression/unsupported-transform",
            message:
                "Cannot generate a type for a Zod transform (z.transform()). " +
                "Its output type exists only in TypeScript, not at runtime, so zenesis cannot read it. " +
                "Use a schema that describes the transformed value instead."
        })
    },
    [ZodTypeKind.ZodLiteral](node) {
        const members = node.def.values.map(value => _createLiteralNode(value))
        return members.length === 1 ? members[0] : tf.createUnionTypeNode(members)
    },
    [ZodTypeKind.ZodTemplateLiteral](node) {
        const parts = node.def.parts.map((part): _TemplatePart => {
            if (typeof part !== "object" || part === null) {
                // Zod interpolates `undefined` as an empty string
                return part === undefined ? "" : `${part}`
            }
            const schema = part as unknown as $ZsMonoLike
            if (schema instanceof z.ZodOptional) {
                // Same for optional schema parts
                return tf.createUnionTypeNode([
                    this.recurse(schema.def.innerType as $ZsMonoLike),
                    _createLiteralNode("")
                ])
            }
            return this.recurse(schema)
        })
        return _createTemplateLiteral(parts)
    },
    [ZodTypeKind.ZodNull](node) {
        return _createLiteralNode(null)
    },
    [ZodTypeKind.ZodNaN](node) {
        return _createLiteralNode(NaN)
    },
    [ZodTypeKind.ZodUndefined](node) {
        return _createLiteralNode(undefined)
    },
    [ZodTypeKind.ZodBoolean](node) {
        return tf.createKeywordTypeNode(SyntaxKind.BooleanKeyword)
    },
    [ZodTypeKind.ZodString](node) {
        return tf.createKeywordTypeNode(SyntaxKind.StringKeyword)
    },
    [ZodTypeKind.ZodNumber](node) {
        return tf.createKeywordTypeNode(SyntaxKind.NumberKeyword)
    },
    [ZodTypeKind.ZodBigInt](node) {
        return tf.createKeywordTypeNode(SyntaxKind.BigIntKeyword)
    },
    [ZodTypeKind.ZodDate](node) {
        return _createAmbientTypeNode("Date")
    },
    [ZodTypeKind.ZodAny](node) {
        return tf.createKeywordTypeNode(SyntaxKind.AnyKeyword)
    },
    [ZodTypeKind.ZodUnknown](node) {
        return tf.createKeywordTypeNode(SyntaxKind.UnknownKeyword)
    },
    [ZodTypeKind.ZodVoid](node) {
        return tf.createKeywordTypeNode(SyntaxKind.VoidKeyword)
    },
    [ZodTypeKind.ZodNever](node) {
        return tf.createKeywordTypeNode(SyntaxKind.NeverKeyword)
    },
    [ZodTypeKind.ZodSymbol](node) {
        return tf.createKeywordTypeNode(SyntaxKind.SymbolKeyword)
    },
    [ZodTypeKind.ZodArray](node) {
        return tf.createArrayTypeNode(this.recurse(node.element))
    },
    [ZodTypeKind.ZodMap](node) {
        return _createMapNode(this.recurse(node.def.keyType), this.recurse(node.def.valueType))
    },
    [ZodTypeKind.ZodSet](node) {
        return _createSetNode(this.recurse(node.def.valueType))
    },
    [ZodTypeKind.ZodRecord](node) {
        return _createRecord(
            this.recurse(node.def.keyType),
            this.recurse(node.def.valueType),
            node.def.partial
        )
    },
    [ZodTypeKind.ZodTuple](node) {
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
    [ZodTypeKind.ZodUnion](node) {
        return tf.createUnionTypeNode(node.def.options.map(option => this.recurse(option)))
    },
    [ZodTypeKind.ZodIntersection](node) {
        return tf.createIntersectionTypeNode([
            this.recurse(node.def.left),
            this.recurse(node.def.right)
        ])
    },
    [ZodTypeKind.ZodNullable](node) {
        return _createNullable(this.recurse(node.def.innerType))
    },
    [ZodTypeKind.ZodDefault](node) {
        return this.recurse(node.def.innerType)
    },
    [ZodTypeKind.ZodPrefault](node) {
        return this.recurse(node.def.innerType)
    },
    [ZodTypeKind.ZodNonOptional](node) {
        return _createNonOptionalNode(this.recurse(node.def.innerType))
    },
    [ZodTypeKind.ZodExactOptional](node) {
        return _createExactOptional(this.recurse(node.def.innerType))
    },
    [ZodTypeKind.ZodPromise](node) {
        return _createPromiseNode(this.recurse(node.unwrap()))
    },
    [ZodTypeKind.ZodCatch](node) {
        return this.recurse(node.def.innerType)
    },

    [ZodTypeKind.ZodLazy](node) {
        return this.recurse(node.def.getter())
    },

    [ZodTypeKind.ZodFunction](zodFunctionNode) {
        return this.recurse(zodToZsFunction(zodFunctionNode.def))
    },
    [ZodTypeKind.ZodObject](node) {
        const properties = this.convertZodShape(node.shape)
        const catchall = node.def.catchall as $ZsMonoLike | undefined
        // strict objects set catchall to never: no extra keys, so no index signature
        if (!catchall || getZsType(catchall) === ZodTypeKind.ZodNever) {
            return tf.createTypeLiteralNode(properties)
        }
        const indexSignature = _createStringIndexSignature(this.recurse(catchall))
        const catchallKind = getZsType(catchall)
        // Every property type is assignable to unknown/any, so one literal is valid.
        // Otherwise `{ a: number; [key: string]: string }` is a TS2411 error, so
        // keep the properties and the index signature in separate literals.
        if (
            properties.length === 0 ||
            catchallKind === ZodTypeKind.ZodUnknown ||
            catchallKind === ZodTypeKind.ZodAny
        ) {
            return tf.createTypeLiteralNode([...properties, indexSignature])
        }
        return tf.createIntersectionTypeNode([
            tf.createTypeLiteralNode(properties),
            tf.createTypeLiteralNode([indexSignature])
        ])
    },
    [ZodTypeKind.ZodOptional](node) {
        // convert to T | undefined
        const innerType = this.recurse(node.def.innerType)
        return tf.createUnionTypeNode([innerType, _createLiteralNode(undefined)])
    },
    [ZodTypeKind.ZodReadonly](node) {
        // TODO: take care of nested readonlies
        const innerType = this.recurse(node.def.innerType)
        return _createReadonlyNode(innerType)
    }
}
