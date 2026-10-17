import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { MemberContext } from "@lib/members/member-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import {
    ModuleScopedFactory,
    ZsFunction,
    ZsGenericFunction,
    ZsDeclMethod,
    ZsDeclCallSignatures,
    ZsDeclProperty,
    ZsTypeVar
} from "@zenesis/schema"
import { SyntaxKind, isIdentifier, type Node } from "typescript/ast"
import { z } from "zod"

const refs = NodeMap.create(() => {
    throw new Error("Unexpected declaration reference")
})
const members = new MemberContext(refs)
const expressions = new TypeExprContext(refs)
const declarations = new TypeDeclContext(refs)
const fn = ZsFunction.create(z.string()).returns(z.number())
const second = ZsFunction.create(z.number()).returns(z.string())
const overloads = ZsDeclCallSignatures.create(() => [fn, second])
const callable = z.intersection(fn, second)

it("always emits callable properties as properties", () => {
    for (const type of [
        fn,
        z.function({ input: z.tuple([z.string()]), output: z.number() }),
        callable
    ]) {
        const generated = members.convert(
            ZsDeclProperty.create("callback", type)
        )
        expect(generated).toHaveLength(1)
        expect(generated[0].kind).toBe(SyntaxKind.PropertySignature)
        expect(generated[0].type?.kind).toBe(
            type === callable
                ? SyntaxKind.IntersectionType
                : SyntaxKind.FunctionType
        )
    }
    const generated = members.convert(
        ZsDeclProperty.create("callback", callable).optional().readonly()
    )
    expect(generated[0].kind).toBe(SyntaxKind.PropertySignature)
    expect(generated[0].postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
    expect(generated[0].modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ReadonlyKeyword
    ])
    const generatedType = generated[0].type
    expect(generatedType?.kind).toBe(SyntaxKind.IntersectionType)

    const object = expressions.recurse(z.object({ callback: callable }))
    expect(object.members).toHaveLength(1)
    expect(object.members[0].kind).toBe(SyntaxKind.PropertySignature)
})

it("emits one method signature per overload with method modifiers", () => {
    const method = ZsDeclMethod.create("run", overloads)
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

    const optional = members.convert(method.optional().access("protected"))
    for (const signature of optional) {
        expect(signature.postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
        expect(signature.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.ProtectedKeyword
        ])
    }
})

it("preserves generic method type parameters and rest parameters", () => {
    const variable = ZsTypeVar.create("T").extends(z.string())
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).rest(variable.arg).returns(variable.arg)
    )
    const generated = members.convert(
        ZsDeclMethod.create(
            "identity",
            ZsDeclCallSignatures.create(() => [generic])
        )
    )
    const signature = generated[0]
    expect(signature.kind).toBe(SyntaxKind.MethodSignature)
    expect(signature.typeParameters).toHaveLength(1)
    expect(signature.typeParameters?.[0].name.text).toBe("T")
    expect(signature.typeParameters?.[0].constraint?.kind).toBe(
        SyntaxKind.StringKeyword
    )
    expect(signature.parameters).toHaveLength(2)
    expect(signature.parameters[0].type?.kind).toBe(SyntaxKind.TypeReference)
    expect(signature.parameters[1].dotDotDotToken?.kind).toBe(
        SyntaxKind.DotDotDotToken
    )
    expect(signature.parameters[1].type?.kind).toBe(SyntaxKind.ArrayType)
    expect(signature.type?.kind).toBe(SyntaxKind.TypeReference)
})

it("preserves the distinction in class and interface declarations", () => {
    const factory = new ModuleScopedFactory()
    const clss = factory.Class("Worker", function* () {
        yield this.Method("run", [fn, second]).optional()
        yield this.Property("callback", callable)
    })
    const iface = factory.Interface("Contract", function* () {
        yield this.Method("run", [fn, second]).optional()
        yield this.Property("callback", callable)
    })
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
        expect(generated.members[0].postfixToken?.kind).toBe(
            SyntaxKind.QuestionToken
        )
    }
})

it("auto-implements methods and properties without duplicating overrides", () => {
    const factory = new ModuleScopedFactory()
    const parent = factory.Interface("Parent", function* () {
        yield this.Method("inherited", fn)
    })
    const contract = factory.Interface("Contract", function* () {
        yield this.Extends(parent)
        yield this.Method("run", [fn, second])
        yield this.Property("callback", callable)
    })
    const clss = factory.Class("Worker", function* () {
        yield this.AutoImplements(contract)
        yield this.AutoImplements(contract)
        yield this.Property("run", z.string())
    })
    const scoped = new TypeDeclContext(
        refs.set(
            contract,
            tf.createTypeReferenceNode(
                tf.createIdentifier("Contract"),
                undefined
            )
        )
    )
    const converted = [...scoped.convertClassBody(clss.body)]
    const named = converted.filter(member => member.name)
    expect(named.map(member => [member.name.text, member.kind])).toEqual([
        ["inherited", SyntaxKind.MethodDeclaration],
        ["callback", SyntaxKind.PropertyDeclaration],
        ["run", SyntaxKind.PropertyDeclaration]
    ])
})
