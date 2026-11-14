import {
    ZsMemberBody,
    ZsClassItem,
    ZsMemberBodyItem,
    ZsDeclarationNodeTable
} from "@zenesis/schema"
import { seq } from "doddle"
import {
    Modifier,
    SyntaxKind,
    TypeParameterDeclaration,
    isHeritageClause,
    isMethodSignatureDeclaration,
    isPropertySignatureDeclaration
} from "@typescript/native/ast"
import { BaseContext } from "../common/context-base.js"
import { TypeExprContext } from "../expressions/type-expr-context.js"
import { MemberContext } from "../members/member-context.js"
import { NodeMap } from "../utils/node-map.js"
import { cases } from "./cases.js"

export class TypeDeclContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeDeclContext(refs) as this
    }
    convert(
        modifiers: Modifier[],
        decl: ZsDeclarationNodeTable[keyof ZsDeclarationNodeTable],
        typeVars?: TypeParameterDeclaration[] | undefined
    ) {
        return (cases as any)[decl.def.zsType].call(
            this,
            modifiers,
            decl,
            typeVars
        )
    }
    createExpressionContext() {
        return new TypeExprContext(this._refs)
    }
    createMemberContext() {
        return new MemberContext(this._refs)
    }

    convertClassBody<T extends ZsMemberBodyItem>(
        body: ZsMemberBody<T>,
        kind: "class" | "interface" = "class"
    ) {
        const wrapped = seq(body.def.decls).cache()
        const memberCtx = this.createMemberContext()
        const converted = wrapped
            .map(x => memberCtx.convert(x))
            .concatMap(x => (Array.isArray(x) ? x : [x]) as any[])
            .map(x => {
                if (
                    kind === "class" &&
                    (isMethodSignatureDeclaration(x) ||
                        isPropertySignatureDeclaration(x))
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
