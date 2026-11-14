import {
    ZsFunction,
    ZsGenericFunction,
    ZsImplements,
    ZsMemberNodeTable,
    ZsDeclCallSignatures,
    ZsTypeVar,
    type ZsOverloads
} from "@zenesis/schema"
import { AnyZodTuple, SchemaOf } from "@zenesis/schema"
import {
    Identifier,
    MethodDeclaration,
    ParameterDeclaration,
    PropertyDeclaration,
    SyntaxKind,
    TypeNode,
    TypeParameterDeclaration,
    TypeReferenceNode,
    isTypeReferenceNode,
    type MethodSignatureDeclaration,
    type PropertySignatureDeclaration
} from "@typescript/native/ast"
import { core, ZodUnknown, type ZodType } from "zod"
import { BaseContext } from "../common/context-base.js"
import { TypeExprContext } from "../expressions/type-expr-context.js"
import {
    _createParameter,
    _createRestParameter,
    _createTypeParameter
} from "../utils/create-nodes.js"
import { extractModifiers } from "../utils/extract-modifiers.js"
import { getParamInfo } from "../utils/get-param-info.js"
import { NodeMap } from "../utils/node-map.js"
import { tf } from "../utils/tf.js"
import { zodToZsFunction } from "../utils/zod-to-zs-function.js"
import { cases } from "./cases.js"
import { ZsToTsMemberTable } from "./table.js"

export class MemberContext extends BaseContext {
    convertZodFunctionToZsFunction(
        zodFunction: core.$ZodFunctionDef<AnyZodTuple, ZodType>
    ): ZsFunction {
        return zodToZsFunction(zodFunction)
    }
    create(refs: NodeMap): this {
        return new MemberContext(refs) as this
    }
    convert<Node extends ZsMemberNodeTable[keyof ZsMemberNodeTable]>(
        member: Node
    ): ZsToTsMemberTable[Node["def"]["zsType"]] {
        return (cases as any)[member.def.zsType].call(this, member)
    }
    getTypeExprForHeritageClause(subject: ZsImplements) {
        const ctx = this.createExpressionContext()
        const typeRefNode = ctx.recurse(subject.def.implemented)
        if (!isTypeReferenceNode(typeRefNode)) {
            throw new Error("Heritage type must resolve to a type reference")
        }
        return this.convertTypeRefToExpr(typeRefNode)
    }

    createExpressionContext() {
        return new TypeExprContext(this._refs)
    }

    convertTypeRefToExpr(node: TypeReferenceNode) {
        const expr = node.typeName as Identifier
        const typeArgs = node.typeArguments
        return tf.createExpressionWithTypeArguments(expr, typeArgs)
    }
    convertTypeVarToDeclaration(typeVarx: ZsTypeVar) {
        const ctx = this.createExpressionContext()
        const constraint =
            typeVarx.def.extends &&
            !(typeVarx.def.extends instanceof ZodUnknown)
                ? ctx.recurse(typeVarx.def.extends)
                : undefined
        const defaultType = typeVarx.def.default
            ? ctx.recurse(typeVarx.def.default)
            : undefined
        return _createTypeParameter(typeVarx, constraint, defaultType)
    }

    convertTypeVarsToDeclarations(typeVars: ZsTypeVar[]) {
        const typeVarDeclarations = [] as TypeParameterDeclaration[]
        for (const typeVar of typeVars) {
            typeVarDeclarations.push(this.convertTypeVarToDeclaration(typeVar))
        }
        return typeVarDeclarations
    }
    convertCallSignaturesToSomethings<T>(
        overloads: ZsOverloads,
        mapper: (
            typeVars: TypeParameterDeclaration[] | undefined,
            args: ParameterDeclaration[],
            returns: TypeNode
        ) => T
    ) {
        return overloads.map(overload => {
            return this.convertZsFunctionToSomething(overload, mapper)
        })
    }
    convertZsFunctionToSomething<T>(
        signature: ZsFunction | ZsGenericFunction,
        mapper: (
            typeVars: TypeParameterDeclaration[] | undefined,
            args: ParameterDeclaration[],
            returns: TypeNode
        ) => T
    ) {
        let typeVars: ZsTypeVar[]
        let f: ZsFunction
        if (signature instanceof ZsGenericFunction) {
            typeVars = signature.def.vars
            f = signature.def.innerType
        } else {
            typeVars = []
            f = signature
        }
        const nested = this.withTypeVars(typeVars)
        const typeArgs = nested.convertTypeVarsToDeclarations(typeVars)
        const args = nested.convertParamsToDeclarations(f.def.args)
        const returns = nested.createExpressionContext().recurse(f.def.returns)
        return mapper(typeArgs, args, returns)
    }

    convertParamsToDeclarations(tuple: AnyZodTuple) {
        const exprContext = this.createExpressionContext()
        const params = tuple.def.items.map((param: SchemaOf, i: number) => {
            const { optional, innerType } = extractModifiers(param, "optional")
            const info = getParamInfo(i, param.meta())
            const paramType = exprContext.recurse(innerType)
            return _createParameter(info.name, paramType, optional)
        })
        if (tuple.def.rest) {
            const rest = tuple.def.rest
            const info = getParamInfo(params.length, rest.meta())
            const restType = exprContext.recurse(rest)
            params.push(_createRestParameter(info.name, restType))
        }
        return params
    }

    convertSignatureToEmptyDeclaration(
        sig: PropertySignatureDeclaration | MethodSignatureDeclaration
    ): PropertyDeclaration | MethodDeclaration {
        if (sig.kind === SyntaxKind.MethodSignature) {
            return tf.createMethodDeclaration(
                sig.modifiers,
                undefined,
                sig.name,
                sig.postfixToken,
                sig.typeParameters,
                sig.parameters,
                sig.type,
                undefined
            )
        }
        return tf.createPropertyDeclaration(
            sig.modifiers,
            sig.name,
            sig.postfixToken,
            sig.type,
            undefined
        )
    }
}
