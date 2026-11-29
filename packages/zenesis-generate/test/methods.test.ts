import { testOwner } from "./test-owner.js"
import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { MemberContext } from "@lib/members/member-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import {
    DeclarationFactory,
    ZsFunction,
    ZsGenericFunction,
    ZsMethod,
    ZsProperty,
    ZsTypeVar
} from "@zenesis/schema"
import {
    SyntaxKind,
    isIdentifier,
    isTypeLiteralNode,
    isUnionTypeNode,
    type Node
} from "@typescript/native/ast"
import { z, ZodNumber } from "zod"
const refs = NodeMap.create(() => {
    throw new Error("Unexpected declaration reference")
})
const members = new MemberContext(refs)
const expressions = new TypeExprContext(refs)
const declarations = new TypeDeclContext(refs)
const fn = ZsFunction.create(z.string()).returns(z.number())
const second = ZsFunction.create(z.number()).returns(z.string())
const overloads = [fn, second]
const callable = z.intersection(fn, second)

it("always emits callable properties as properties", () => {
    for (const type of [
        fn,
        z.function({ input: z.tuple([z.string()]), output: z.number() }),
        callable
    ]) {
        const generated = members.convert(ZsProperty.create(type).Declare("callback", testOwner))
        expect(generated).toHaveLength(1)
        expect(generated[0].kind).toBe(SyntaxKind.PropertySignature)
        expect(generated[0].type?.kind).toBe(
            type === callable ? SyntaxKind.IntersectionType : SyntaxKind.FunctionType
        )
    }
    const generated = members.convert(
        ZsProperty.create(callable.optional().readonly()).Declare("callback", testOwner)
    )
    expect(generated[0].kind).toBe(SyntaxKind.PropertySignature)
    expect(generated[0].postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
    expect(generated[0].modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ReadonlyKeyword
    ])
    const generatedType = generated[0].type
    // an optional property's type is `T | undefined`
    if (!generatedType || !isUnionTypeNode(generatedType)) throw new Error("expected a union")
    expect(generatedType.types.map(type => type.kind)).toEqual([
        SyntaxKind.IntersectionType,
        SyntaxKind.UndefinedKeyword
    ])

    const object = expressions.recurse(z.object({ callback: callable }))
    if (!isTypeLiteralNode(object)) throw new Error("expected a type literal")
    expect(object.members).toHaveLength(1)
    expect(object.members[0].kind).toBe(SyntaxKind.PropertySignature)
})

it("emits one method signature per overload with method modifiers", () => {
    const method = ZsMethod.create(overloads).Declare("run", testOwner)
    const generated = members.convert(method)
    expect(generated).toHaveLength(2)
    expect(generated.map(signature => signature.kind)).toEqual([
        SyntaxKind.MethodSignature,
        SyntaxKind.MethodSignature
    ])
    expect(isIdentifier(generated[0].name)).toBe(true)
    if (isIdentifier(generated[0].name)) {
        expect(generated[0].name.text).toBe("run")
    }
    expect(generated[0].parameters[0].type?.kind).toBe(SyntaxKind.StringKeyword)
    expect(generated[0].type?.kind).toBe(SyntaxKind.NumberKeyword)
    expect(generated[1].parameters[0].type?.kind).toBe(SyntaxKind.NumberKeyword)
    expect(generated[1].type?.kind).toBe(SyntaxKind.StringKeyword)
    expect(generated[0].postfixToken).toBeUndefined()
    expect(generated[0].modifiers).toHaveLength(0)

    const protectedSignatures = members.convert(
        ZsMethod.create(overloads).access("protected").Declare("protectedRun", testOwner)
    )
    for (const signature of protectedSignatures) {
        expect(signature.postfixToken).toBeUndefined()
        expect(signature.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.ProtectedKeyword
        ])
    }

    const publicSignatures = members.convert(
        ZsMethod.create(overloads).access("public").Declare("publicRun", testOwner)
    )
    for (const signature of publicSignatures) {
        expect(signature.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.PublicKeyword
        ])
    }
})

it("preserves generic method type parameters and rest parameters", () => {
    const variable = ZsTypeVar.create("T").extends(z.string())
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).rest(variable.arg).returns(variable.arg)
    )
    const generated = members.convert(ZsMethod.create([generic]).Declare("identity", testOwner))
    const signature = generated[0]
    expect(signature.kind).toBe(SyntaxKind.MethodSignature)
    expect(signature.typeParameters).toHaveLength(1)
    expect(signature.typeParameters?.[0].name.text).toBe("T")
    expect(signature.typeParameters?.[0].constraint?.kind).toBe(SyntaxKind.StringKeyword)
    expect(signature.parameters).toHaveLength(2)
    expect(signature.parameters[0].type?.kind).toBe(SyntaxKind.TypeReference)
    expect(signature.parameters[1].dotDotDotToken?.kind).toBe(SyntaxKind.DotDotDotToken)
    expect(signature.parameters[1].type?.kind).toBe(SyntaxKind.ArrayType)
    expect(signature.type?.kind).toBe(SyntaxKind.TypeReference)
})

it("preserves the distinction in class and interface declarations", () => {
    const factory = new DeclarationFactory(testOwner)
    const clss = factory
        .class(function* () {
            yield this.method([fn, second]).Declare("run")
            yield this.property(callable).Declare("callback")
        })
        .Declare("Worker")
    const iface = factory
        .interface(function* () {
            yield this.method([fn, second]).Declare("run")
            yield this.property(callable).Declare("callback")
        })
        .Declare("Contract")
    for (const [node, methodKind, propertyKind] of [
        [clss, SyntaxKind.MethodDeclaration, SyntaxKind.PropertyDeclaration],
        [iface, SyntaxKind.MethodSignature, SyntaxKind.PropertySignature]
    ] as const) {
        const generated = declarations.convert([], node)
        expect(generated.members.map((member: Node) => member.kind)).toEqual([
            methodKind,
            methodKind,
            propertyKind
        ])
        expect(generated.members[0].postfixToken).toBeUndefined()
    }
})
