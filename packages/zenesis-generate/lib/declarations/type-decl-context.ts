import {
    ZsClassBody,
    ZsClassItem,
    ZsDeclarationNodeTable,
    ZsImplements,
    ZsIndexer,
    ZsDeclProperty,
    ZsDeclMethod,
    isProperty,
    isMethod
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

    *getAutoProperties(
        body: ZsImplements,
        depth = 0
    ): Iterable<ZsDeclProperty | ZsDeclMethod | ZsIndexer> {
        for (const decl of body.def.implemented.body.declarations) {
            if (
                decl instanceof ZsDeclProperty ||
                decl instanceof ZsDeclMethod ||
                decl instanceof ZsIndexer
            ) {
                yield decl
            }
            if (decl instanceof ZsImplements) {
                yield* this.getAutoProperties(decl, depth + 1)
            }
        }
    }
    convertClassBody<T extends ZsClassItem>(
        body: ZsClassBody<T>,
        kind: "class" | "interface" = "class"
    ) {
        const wrapped = seq(body.def.decls).cache()
        const self = this
        const memberCtx = this.createMemberContext()
        const names = wrapped
            .filter(x => isProperty(x) || isMethod(x))
            .map(x => x.name)
            .toSet()
            .pull()
        const converted = wrapped
            .concatMap(function* (x) {
                yield x
                if (
                    !(x instanceof ZsImplements) ||
                    x.def.kind !== "auto implement"
                ) {
                    return
                }

                for (const prop of self.getAutoProperties(x)) {
                    if (
                        !(
                            prop instanceof ZsDeclProperty ||
                            prop instanceof ZsDeclMethod
                        )
                    ) {
                        yield prop
                        continue
                    }
                    if (names.has(prop.name)) {
                        continue
                    }
                    names.add(prop.name)
                    yield prop
                }
            })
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
