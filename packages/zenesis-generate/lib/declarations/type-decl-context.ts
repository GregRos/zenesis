import {
    type $Has_ClassShape,
    isZsClassMember,
    isZsCallSignatures,
    ZsConstruct,
    ZsMonoType,
    ZsDeclarationNodeTable
} from "@zenesis/schema"
import { seq } from "doddle"
import {
    Modifier,
    SyntaxKind,
    TypeParameterDeclaration,
    isHeritageClause,
    isTypeReferenceNode,
    isMethodSignatureDeclaration,
    isPropertySignatureDeclaration
} from "@typescript/native/ast"
import { BaseContext } from "../common/context-base.js"
import { TypeExprContext } from "../expressions/type-expr-context.js"
import { MemberContext } from "../members/member-context.js"
import { NodeMap } from "../utils/node-map.js"
import { cases } from "./cases.js"
import { tf } from "../utils/tf.js"

export class TypeDeclContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeDeclContext(refs) as this
    }
    convert(
        modifiers: Modifier[],
        decl: ZsDeclarationNodeTable[keyof ZsDeclarationNodeTable],
        typeVars?: TypeParameterDeclaration[] | undefined
    ) {
        return (cases as any)[decl.def.zsType].call(this, modifiers, decl, typeVars)
    }
    createExpressionContext() {
        return new TypeExprContext(this._refs)
    }
    createMemberContext() {
        return new MemberContext(this._refs)
    }

    extendsClause(parents: $Has_ClassShape[]) {
        const expressions = parents.map(parent => {
            if (!(parent instanceof ZsMonoType))
                throw new Error("Expected a class or interface reference")
            const type = this.createExpressionContext().recurse(parent)
            if (!isTypeReferenceNode(type))
                throw new Error("Expected a type reference in extends clause")
            return this.createMemberContext().convertTypeRefToExpr(type)
        })
        return tf.createHeritageClause(SyntaxKind.ExtendsKeyword, expressions)
    }
    convertClassBody(body: Iterable<unknown>, kind: "class" | "interface" = "class") {
        const wrapped = seq(body)
        const memberCtx = this.createMemberContext()
        const converted = wrapped
            .map((member: unknown) => {
                if (
                    isZsClassMember(member) ||
                    isZsCallSignatures(member) ||
                    member instanceof ZsConstruct
                ) {
                    return memberCtx.convert(member)
                }
                throw new Error("Unknown member type")
            })
            .concatMap(x => (Array.isArray(x) ? x : [x]) as any[])
            .map(x => {
                if (
                    kind === "class" &&
                    (isMethodSignatureDeclaration(x) || isPropertySignatureDeclaration(x))
                ) {
                    return memberCtx.convertSignatureToEmptyDeclaration(x)
                }
                return x
            })
            .orderBy(x => {
                if (isHeritageClause(x)) {
                    return x.token === SyntaxKind.ExtendsKeyword ? 0 : 1
                }
                return 2
            })
        return converted.cache()
    }
}
