import { isZsPossiblyGeneric, ZsDeclKind, ZsTypeKind, type ZsTypeNodeTable } from "@zenesis/schema"
import { _createAmbientTypeNode } from "../utils/create-ambient-type.js"
import { _createKeyOfNode, _createMappedTypeNode } from "../utils/create-nodes.js"
import { tf } from "../utils/tf.js"
import type { ZsTsTable } from "./table.js"
import type { TypeExprContext } from "./type-expr-context.js"

export const zsCases: {
    [Kind in keyof ZsTsTable]: (
        this: TypeExprContext,
        node: ZsTypeNodeTable[Kind]
    ) => ZsTsTable[Kind]
} = {
    [ZsDeclKind.Value](node) {
        throw new Error("???")
    },
    [ZsDeclKind.GenericClass](node) {
        return this.get(node)
    },
    [ZsDeclKind.GenericInterface](node) {
        return this.get(node)
    },
    [ZsDeclKind.GenericTypeAlias](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsThis](node) {
        return tf.createThisTypeNode()
    },
    [ZsDeclKind.Enum](node) {
        return this.get(node)
    },
    [ZsDeclKind.ExternalImport](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsAmbient](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsInstantiation](node) {
        if (!isZsPossiblyGeneric(node.def.generic)) throw new Error("Unknown generic reference")
        const generic = this.get(node.def.generic)
        const typeArgs = node.def.args.map(typeArg => this.recurse(typeArg))
        return tf.createTypeReferenceNode(generic.typeName, typeArgs)
    },
    [ZsDeclKind.Class](node) {
        return this.get(node)
    },
    [ZsDeclKind.Interface](node) {
        return this.get(node)
    },
    [ZsDeclKind.TypeAlias](node) {
        return this.get(node)
    },
    [ZsDeclKind.TypeArg](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsMappingKeyRef](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsKeyof](node) {
        return _createKeyOfNode(this.recurse(node.def.of))
    },
    [ZsTypeKind.ZsLookup](node) {
        const targetType = this.recurse(node.def.target)
        const indexType = this.recurse(node.def.key)
        return tf.createIndexedAccessTypeNode(targetType, indexType)
    },
    [ZsTypeKind.ZsFunction](node) {
        return this.createMemberContext().convertZsFunctionToSomething(
            node,
            tf.createFunctionTypeNode
        )
    },
    [ZsTypeKind.ZsMapped](node) {
        const typeVar = node.def.var
        const typeParamRef = _createAmbientTypeNode(typeVar.def.name)
        const nested = this.set(typeVar, typeParamRef)

        const constraintType = nested.recurse(typeVar.def.in)
        // without an `as` clause the key type is the key variable itself, and
        // `[K in X as K]` says nothing `[K in X]` doesn't, so leave the clause out
        const nameType = node.def.keyType === typeVar ? undefined : nested.recurse(node.def.keyType)
        const valueType = nested.recurse(node.def.value)

        return _createMappedTypeNode({
            constraintType,
            nameType,
            valueType,
            typeVar,
            modifiers: node.def.modifiers
        })
    },
    [ZsTypeKind.ZsIf](node) {
        return tf.createConditionalTypeNode(
            this.recurse(node.def.subject),
            this.recurse(node.def.extends),
            this.recurse(node.def.true),
            this.recurse(node.def.false)
        )
    },
    [ZsTypeKind.ZsGenericFunction](node) {
        return this.createMemberContext().convertZsFunctionToSomething(
            node,
            tf.createFunctionTypeNode
        )
    }
}
