import {
    ZsDeclarationNodeTable,
    ZsImplements,
    ZsModuleDeclKind,
    zenesisError,
    type ZsClassBody
} from "@zenesis/schema"
import {
    Modifier,
    SyntaxKind,
    TypeParameterDeclaration,
    isHeritageClause
} from "typescript/ast"
import { tf } from "../utils/tf"
import { ZsToTsDeclTable } from "./table"
import { TypeDeclContext } from "./type-decl-context"

export const cases: {
    [Kind in keyof ZsToTsDeclTable]: (
        this: TypeDeclContext,
        modifiers: Modifier[],
        node: ZsDeclarationNodeTable[Kind],
        typeVars?: TypeParameterDeclaration[] | undefined
    ) => ZsToTsDeclTable[Kind]
} = {
    [ZsModuleDeclKind.Generic](modifiers, generic) {
        const scoped = this.withTypeVars(generic.def.vars)
        const typeVars = scoped
            .createMemberContext()
            .convertTypeVarsToDeclarations(generic.def.vars)
        return scoped.convert(modifiers, generic.def.innerType, typeVars)
    },
    [ZsModuleDeclKind.Class](modifiers, clss, typeVars) {
        modifiers.push(tf.createToken(SyntaxKind.DeclareKeyword))

        if (clss.def.abstract) {
            modifiers.push(tf.createToken(SyntaxKind.AbstractKeyword))
        }
        let body = clss.def.body as ZsClassBody
        if (clss.def.parent) {
            body = body.add(
                ZsImplements.create(clss, clss.def.parent, "extend")
            )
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
    [ZsModuleDeclKind.Interface](modifiers, iface, typeVars) {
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
    [ZsModuleDeclKind.Enum](modifiers, node) {
        throw zenesisError({
            code: "NotImplemented",
            message: "Enums not implemented"
        })
    },
    [ZsModuleDeclKind.TypeAlias](modifiers, alias, typeVars) {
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
    [ZsModuleDeclKind.Value](node) {
        throw zenesisError({
            code: "NotImplemented",
            message: "Values not implemented"
        })
    }
}
