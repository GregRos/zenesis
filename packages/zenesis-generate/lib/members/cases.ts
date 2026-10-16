import {
    ZsMemberKind,
    ZsMemberNodeTable,
    ZsOverloads,
    ZsTypeNodeTable,
    zenesisError
} from "@zenesis/schema"
import { CallSignatureDeclaration, Modifier, SyntaxKind } from "typescript/ast"
import { z } from "zod"
import { extractModifiers } from "../utils/extract-modifiers"
import { tf } from "../utils/tf"
import { getAccess } from "../utils/tokens"
import { MemberContext } from "./member-context"
import { ZsToTsMemberTable } from "./table"

export const cases: {
    [Kind in keyof ZsToTsMemberTable]: (
        this: MemberContext,
        node: ZsMemberNodeTable[Kind]
    ) => ZsToTsMemberTable[Kind]
} = {
    [ZsMemberKind.ZsCallSignature](node) {
        const ctx = this.createExpressionContext()
        return this.convertOverloadsToSomethings(
            node._def.overloads,
            (typeVars, args, returns) => {
                return tf.createCallSignatureDeclaration(
                    typeVars,
                    args,
                    returns
                )
            }
        )
    },
    [ZsMemberKind.ZsProperty](member) {
        const modifiers = [] as Modifier[]
        const ctx = this.createExpressionContext()
        if (member._def.access !== "public") {
            modifiers.push(getAccess(member._def.access ?? "public"))
        }

        const name = member.name
        const memberType = member._def
            .innerType as ZsTypeNodeTable[keyof ZsTypeNodeTable]
        const { optional, readonly, innerType } = extractModifiers(
            memberType,
            "ZodOptional",
            "ZodReadonly"
        )
        if (readonly) {
            modifiers.push(readonly)
        }
        if (memberType instanceof ZsOverloads) {
            const callSignatures = ctx
                .recurse(memberType)
                .members.map(x => x as CallSignatureDeclaration)
                .map(sig => {
                    return tf.createMethodSignatureDeclaration(
                        modifiers,
                        tf.createIdentifier(name),
                        optional,
                        sig.typeParameters,
                        sig.parameters,
                        sig.type
                    )
                })
            return callSignatures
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
    [ZsMemberKind.ZsIndexer](indexer) {
        const ctx = this.createExpressionContext()
        const keyParams = this.convertParamsToDeclarations(
            z.tuple([indexer._def.keyType])
        )
        const valueType = ctx.recurse(indexer._def.valueType)
        return tf.createIndexSignatureDeclaration(
            undefined,
            keyParams,
            valueType
        )
    },
    [ZsMemberKind.ZsConstructor](node) {
        const params = this.convertParamsToDeclarations(node._def.args)
        return tf.createConstructorDeclaration(undefined, undefined, params)
    },
    [ZsMemberKind.ZsConstruct](node) {
        const expr = this.createExpressionContext()
        const types = expr.recurse(node._def.overloads).members.map(member => {
            const sig = member as CallSignatureDeclaration
            return tf.createConstructSignatureDeclaration(
                sig.typeParameters,
                sig.parameters,
                sig.type
            )
        })
        return types
    },
    [ZsMemberKind.ZsImplements](node) {
        const typeExpr = this.getTypeExprForHeritageClause(node)
        if (node._def.kind === "extend") {
            return tf.createHeritageClause(SyntaxKind.ExtendsKeyword, [
                typeExpr
            ])
        } else if (node._def.kind === "auto implement") {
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
