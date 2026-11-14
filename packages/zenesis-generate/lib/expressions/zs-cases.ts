import { ZsTypeKind, type ZsTypeNodeTable } from "../index.js"
import { _createAmbientTypeNode } from "../utils/create-ambient-type.js"
import {
    _createKeyOfNode,
    _createMappedTypeNode
} from "../utils/create-nodes.js"
import { tf } from "../utils/tf.js"
import type { ZsTsTable } from "./table.js"
import type { TypeExprContext } from "./type-expr-context.js"

export const zsCases: {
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
    [ZsTypeKind.ZsClass](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsInterface](node) {
        return this.get(node)
    },
    [ZsTypeKind.TypeAlias](node) {
        return this.get(node)
    },
    [ZsTypeKind.ZsTypeArg](node) {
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
        const indexType = this.recurse(node.def.index)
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
    [ZsTypeKind.ZsIf](node) {
        return tf.createConditionalTypeNode(
            this.recurse(node.def.subject),
            this.recurse(node.def.extends),
            this.recurse(node.def.then),
            this.recurse(node.def.else)
        )
    },
    [ZsTypeKind.ZsGenericFunction](node) {
        return this.createMemberContext().convertZsFunctionToSomething(
            node,
            tf.createFunctionTypeNode
        )
    }
}
