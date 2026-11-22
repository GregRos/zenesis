import { ZsDeclarationNodeTable, ZsDeclKind, zenesisError } from "@zenesis/schema"
import { Modifier } from "@typescript/native/ast"
import { ZsToTsDeclTable } from "./table.js"
import { TypeDeclContext } from "./type-decl-context.js"

export const cases: {
    [Kind in keyof ZsToTsDeclTable]: (
        this: TypeDeclContext,
        modifiers: Modifier[],
        node: ZsDeclarationNodeTable[Kind]
    ) => ZsToTsDeclTable[Kind]
} = {
    [ZsDeclKind.Class](modifiers, node) {
        return this.emitClass({
            name: node.def.name,
            modifiers,
            abstract: node.def.abstract,
            parent: node.def.parent,
            body: () => node.body
        })
    },
    [ZsDeclKind.GenericClass](modifiers, node) {
        return this.emitClass({
            name: node.def.name,
            modifiers,
            abstract: node.def.abstract,
            parent: node.def.parent,
            typeVars: node.def.vars,
            body: () => node.body
        })
    },
    [ZsDeclKind.Interface](modifiers, node) {
        return this.emitInterface({
            name: node.def.name,
            modifiers,
            extends: node.def.extends,
            body: () => node.body
        })
    },
    [ZsDeclKind.GenericInterface](modifiers, node) {
        return this.emitInterface({
            name: node.def.name,
            modifiers,
            extends: node.def.extends,
            typeVars: node.def.vars,
            body: () => node.body
        })
    },
    [ZsDeclKind.TypeAlias](modifiers, node) {
        return this.emitTypeAlias({
            name: node.def.name,
            modifiers,
            definition: () => node.resolveDefinition()
        })
    },
    [ZsDeclKind.GenericTypeAlias](modifiers, node) {
        return this.emitTypeAlias({
            name: node.def.name,
            modifiers,
            typeVars: node.def.vars,
            definition: () => node.resolveDefinition()
        })
    },
    [ZsDeclKind.Enum]() {
        throw zenesisError({ code: "NotImplemented", message: "Enums not implemented" })
    },
    [ZsDeclKind.Value]() {
        throw zenesisError({ code: "NotImplemented", message: "Values not implemented" })
    }
}
