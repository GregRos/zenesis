import {
    ZsDeclarationNodeTable,
    ZsImplements,
    ZsDeclKind,
    zenesisError,
    type ZsMemberBody
} from "@zenesis/schema"
import {
    Modifier,
    SyntaxKind,
    TypeParameterDeclaration,
    isHeritageClause
} from "@typescript/native/ast"
import { tf } from "../utils/tf.js"
import { ZsToTsDeclTable } from "./table.js"
import { TypeDeclContext } from "./type-decl-context.js"

export const cases: {
    [Kind in keyof ZsToTsDeclTable]: (
        this: TypeDeclContext,
        modifiers: Modifier[],
        node: ZsDeclarationNodeTable[Kind],
        typeVars?: TypeParameterDeclaration[] | undefined
    ) => ZsToTsDeclTable[Kind]
} = {
    [ZsDeclKind.Generic](modifiers, generic) {
        const scoped = this.withTypeVars(generic.def.vars)
        const typeVars = scoped
            .createMemberContext()
            .convertTypeVarsToDeclarations(generic.def.vars)
        return scoped.convert(modifiers, generic.def.innerType, typeVars)
    },
    [ZsDeclKind.Class](modifiers, clss, typeVars) {
        modifiers.push(tf.createToken(SyntaxKind.DeclareKeyword))

        if (clss.def.abstract) {
            modifiers.push(tf.createToken(SyntaxKind.AbstractKeyword))
        }
        let body = clss.def.body as ZsMemberBody
        if (clss.def.parent) {
            body = body.add(ZsImplements.create(clss.def.parent, "extends"))
        }
        let all = this.convertClassBody(body)
        const heritages = all
            .filter(x => isHeritageClause(x))
            .toArray()
            .pull()

        const others = all
            .filter(x => !isHeritageClause(x))
            .toArray()
            .pull()
        return tf.createClassDeclaration(
            modifiers,
            tf.createIdentifier(clss.name),
            typeVars,
            heritages,
            others
        )
    },
    [ZsDeclKind.Interface](modifiers, iface, typeVars) {
        modifiers.push(tf.createToken(SyntaxKind.DeclareKeyword))
        const parts = this.convertClassBody(iface.def.body, "interface")
        const heritages = parts
            .filter(x => isHeritageClause(x))
            .toArray()
            .pull()

        const others = parts
            .filter(x => !isHeritageClause(x))
            .toArray()
            .pull()
        return tf.createInterfaceDeclaration(
            modifiers,
            tf.createIdentifier(iface.name),
            typeVars,
            heritages,
            others as any
        )
    },
    [ZsDeclKind.Enum](modifiers, node) {
        throw zenesisError({
            code: "NotImplemented",
            message: "Enums not implemented"
        })
    },
    [ZsDeclKind.TypeAlias](modifiers, alias, typeVars) {
        modifiers.push(tf.createToken(SyntaxKind.DeclareKeyword))
        const ctx = this.createExpressionContext()
        const type = ctx.recurse(alias.def.definition())
        return tf.createTypeAliasDeclaration(
            modifiers,
            tf.createIdentifier(alias.name),
            typeVars,
            type
        )
    },
    [ZsDeclKind.Value](node) {
        throw zenesisError({
            code: "NotImplemented",
            message: "Values not implemented"
        })
    }
}
