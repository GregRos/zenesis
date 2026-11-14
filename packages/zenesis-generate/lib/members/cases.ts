import {
    ZsMemberKind,
    ZsMemberNodeTable,
    ZsTypeNodeTable
} from "@zenesis/schema"
import { Modifier } from "@typescript/native/ast"
import { z } from "zod"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { _getHeritageClause } from "../utils/get-heritage-clause.js"
import { tf } from "../utils/tf.js"
import {
    getAccess,
    getOptional,
    getPropertyModifiers
} from "../utils/tokens.js"
import { MemberContext } from "./member-context.js"
import { ZsToTsMemberTable } from "./table.js"
import { getParamInfo } from "../utils/get-param-info.js"

export const cases: {
    [Kind in keyof ZsToTsMemberTable]: (
        this: MemberContext,
        node: ZsMemberNodeTable[Kind]
    ) => ZsToTsMemberTable[Kind]
} = {
    [ZsMemberKind.CallSignature](node) {
        return this.convertCallSignaturesToSomethings(
            node.def.overloads,
            tf.createCallSignatureDeclaration
        )
    },
    [ZsMemberKind.Property](member) {
        const ctx = this.createExpressionContext()
        z
        const name = member.name
        const type = member.def
            .innerType as ZsTypeNodeTable[keyof ZsTypeNodeTable]
        const { optional, readonly, innerType } = extractModifiers(
            type,
            "optional",
            "readonly"
        )
        return [
            tf.createPropertySignatureDeclaration(
                getPropertyModifiers(member, readonly),
                tf.createIdentifier(name),
                optional,
                ctx.recurse(innerType),
                tf.createOmittedExpression()
            )
        ]
    },
    [ZsMemberKind.Method](member) {
        const modifiers: Modifier[] = []
        if (member.def.access !== "public") {
            modifiers.push(getAccess(member.def.access ?? "public"))
        }
        return this.convertCallSignaturesToSomethings(
            member.def.overloads,
            (typeVars, args, returns) =>
                tf.createMethodSignatureDeclaration(
                    modifiers,
                    tf.createIdentifier(member.name),
                    member.def.optional ? getOptional("normal") : undefined,
                    typeVars,
                    args,
                    returns
                )
        )
    },
    [ZsMemberKind.Indexer](indexer) {
        const ctx = this.createExpressionContext()
        const keyType = indexer.def.keyType
        const paramInfo = getParamInfo(0, keyType.meta())
        const valueType = ctx.recurse(indexer.def.valueType)

        return tf.createIndexSignatureDeclaration(
            undefined,
            [
                tf.createParameterDeclaration(
                    undefined,
                    undefined,
                    tf.createIdentifier(paramInfo.name),
                    undefined,
                    ctx.recurse(keyType)
                )
            ],
            valueType
        )
    },
    [ZsMemberKind.Constructor](node) {
        const params = this.convertParamsToDeclarations(node.def.args)
        return tf.createConstructorDeclaration(undefined, undefined, params)
    },
    [ZsMemberKind.ConstructSignature](node) {
        return this.convertCallSignaturesToSomethings(
            node.def.overloads,
            tf.createConstructSignatureDeclaration
        )
    },
    [ZsMemberKind.Implements](node) {
        const typeExpr = this.getTypeExprForHeritageClause(node)
        return _getHeritageClause(node, typeExpr)
    }
}
