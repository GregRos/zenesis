import {
    ZsDeclarationNodeTable,
    ZsDeclKind,
    zenesisError,
    OriginContextTracker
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
        const all = this.convertClassBody(clss.body)
        const heritages = clss.def.parent ? [this.extendsClause([clss.def.parent])] : []

        const others = all
            .filter(x => !isHeritageClause(x))
            .toArray()
            .pull()
        return tf.createClassDeclaration(
            modifiers,
            tf.createIdentifier(clss.def.name),
            typeVars,
            heritages,
            others
        )
    },
    [ZsDeclKind.Interface](modifiers, iface, typeVars) {
        modifiers.push(tf.createToken(SyntaxKind.DeclareKeyword))
        const parts = this.convertClassBody(iface.body, "interface")
        const heritages = iface.def.extends.length ? [this.extendsClause(iface.def.extends)] : []

        const others = parts
            .filter(x => !isHeritageClause(x))
            .toArray()
            .pull()
        return tf.createInterfaceDeclaration(
            modifiers,
            tf.createIdentifier(iface.def.name),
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
        const definition = OriginContextTracker.run(alias.def.owner, () => alias.def.definition(alias))
        const type = ctx.recurse(definition)
        return tf.createTypeAliasDeclaration(
            modifiers,
            tf.createIdentifier(alias.def.name),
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
