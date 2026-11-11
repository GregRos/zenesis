import {
    ZsMemberKind,
    ZsMemberNodeTable,
    ZsTypeNodeTable,
    zenesisError
} from "@zenesis/schema"
import { Modifier, SyntaxKind } from "@typescript/native/ast"
import { z } from "zod"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { tf } from "../utils/tf.js"
import { getAccess, getOptional } from "../utils/tokens.js"
import { MemberContext } from "./member-context.js"
import { ZsToTsMemberTable } from "./table.js"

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
        const modifiers = [] as Modifier[]
        const ctx = this.createExpressionContext()
        if (member.def.access !== "public") {
            modifiers.push(getAccess(member.def.access ?? "public"))
        }

        const name = member.name
        const type = member.def
            .innerType as ZsTypeNodeTable[keyof ZsTypeNodeTable]
        const { optional, readonly, innerType } = extractModifiers(
            type,
            "optional",
            "readonly"
        )
        if (readonly) {
            modifiers.push(readonly)
        }
        return [
            tf.createPropertySignatureDeclaration(
                modifiers,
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
        const keyParams = this.convertParamsToDeclarations(
            z.tuple([indexer.def.keyType])
        )
        const valueType = ctx.recurse(indexer.def.valueType)
        return tf.createIndexSignatureDeclaration(
            undefined,
            keyParams,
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
        if (node.def.kind === "extend") {
            return tf.createHeritageClause(SyntaxKind.ExtendsKeyword, [
                typeExpr
            ])
        } else if (node.def.kind === "auto implement") {
            return tf.createHeritageClause(SyntaxKind.ImplementsKeyword, [
                typeExpr
            ])
        }
        throw zenesisError({
            code: "UnknownHeritageType",
            message: "Unknown heritage type"
        })
    }
}
