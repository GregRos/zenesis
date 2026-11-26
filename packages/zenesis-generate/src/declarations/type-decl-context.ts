import {
    type $Has_ClassShape,
    type $ZsMonoLike,
    type ZsTypeVar,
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

export interface DeclarationOptions {
    name: string
    modifiers: Modifier[]
    typeVars?: ZsTypeVar[]
}

export interface ClassDeclarationOptions extends DeclarationOptions {
    abstract: boolean
    parent: $Has_ClassShape | null
    body: () => Iterable<unknown>
}

export interface InterfaceDeclarationOptions extends DeclarationOptions {
    extends: $Has_ClassShape[]
    body: () => Iterable<unknown>
}

export interface TypeAliasDeclarationOptions extends DeclarationOptions {
    definition: () => $ZsMonoLike
}

export class TypeDeclContext extends BaseContext {
    create(refs: NodeMap): this {
        return new TypeDeclContext(refs) as this
    }
    convert(modifiers: Modifier[], decl: ZsDeclarationNodeTable[keyof ZsDeclarationNodeTable]) {
        return (cases as any)[decl.def.zsType].call(this, modifiers, decl)
    }
    createExpressionContext() {
        return new TypeExprContext(this._refs)
    }
    createMemberContext() {
        return new MemberContext(this._refs)
    }

    private declarationScope(typeVars?: ZsTypeVar[]) {
        const scoped = typeVars?.length ? this.withTypeVars(typeVars) : this
        const parameters = typeVars?.length
            ? scoped.createMemberContext().convertTypeVarsToDeclarations(typeVars)
            : undefined
        return { scoped, parameters }
    }

    emitClass(options: ClassDeclarationOptions) {
        const { scoped, parameters } = this.declarationScope(options.typeVars)
        const modifiers = [...options.modifiers, tf.createToken(SyntaxKind.DeclareKeyword)]
        if (options.abstract) modifiers.push(tf.createToken(SyntaxKind.AbstractKeyword))
        const heritage = options.parent ? [scoped.extendsClause([options.parent])] : []
        const members = scoped.convertClassBody(options.body()).toArray().pull()
        return tf.createClassDeclaration(
            modifiers,
            tf.createIdentifier(options.name),
            parameters,
            heritage,
            members
        )
    }

    emitInterface(options: InterfaceDeclarationOptions) {
        const { scoped, parameters } = this.declarationScope(options.typeVars)
        const modifiers = [...options.modifiers, tf.createToken(SyntaxKind.DeclareKeyword)]
        const heritage = options.extends.length ? [scoped.extendsClause(options.extends)] : []
        const members = scoped.convertClassBody(options.body(), "interface").toArray().pull()
        return tf.createInterfaceDeclaration(
            modifiers,
            tf.createIdentifier(options.name),
            parameters,
            heritage,
            members as any
        )
    }

    emitTypeAlias(options: TypeAliasDeclarationOptions) {
        const { scoped, parameters } = this.declarationScope(options.typeVars)
        const modifiers = [...options.modifiers, tf.createToken(SyntaxKind.DeclareKeyword)]
        const type = scoped.createExpressionContext().recurse(options.definition())
        return tf.createTypeAliasDeclaration(
            modifiers,
            tf.createIdentifier(options.name),
            parameters,
            type
        )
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

        return converted.cache()
    }
}
