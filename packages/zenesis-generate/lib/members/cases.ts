import {
    ZsMemberKind,
    ZsMemberNodeTable,
    ZsTypeNodeTable,
    zenesisError
} from "@zenesis/schema"
import { Modifier, SyntaxKind } from "typescript/ast"
import { z } from "zod"
import { extractModifiers } from "../utils/extract-modifiers"
import { tf } from "../utils/tf"
import { getAccess, getOptional } from "../utils/tokens"
import { MemberContext } from "./member-context"
import { ZsToTsMemberTable } from "./table"

export const cases: {
    [Kind in keyof ZsToTsMemberTable]: (
        this: MemberContext,
        node: ZsMemberNodeTable[Kind]
    ) => ZsToTsMemberTable[Kind]
} = {
    [ZsMemberKind.ZsCallSignatures](node) {
        return this.convertCallSignaturesToSomethings(
            node,
            tf.createCallSignatureDeclaration
        )
    },
    [ZsMemberKind.ZsProperty](member) {
        const modifiers = [] as Modifier[]
        const ctx = this.createExpressionContext()
        if (member.def.access !== "public") {
            modifiers.push(getAccess(member.def.access ?? "public"))
        }

        const name = member.name
        const memberType = member.def
            .innerType as ZsTypeNodeTable[keyof ZsTypeNodeTable]
        const { optional, readonly, innerType } = extractModifiers(
            memberType,
            "ZodOptional",
            "ZodReadonly"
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
    [ZsMemberKind.ZsMethod](member) {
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
    [ZsMemberKind.ZsIndexer](indexer) {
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
    [ZsMemberKind.ZsConstructor](node) {
        const params = this.convertParamsToDeclarations(node.def.args)
        return tf.createConstructorDeclaration(undefined, undefined, params)
    },
    [ZsMemberKind.ZsConstructSignature](node) {
        return this.convertCallSignaturesToSomethings(
            node.def.overloads,
            tf.createConstructSignatureDeclaration
        )
    },
    [ZsMemberKind.ZsImplements](node) {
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
