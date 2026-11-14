import { jest } from "@jest/globals"
import { MemberContext } from "@lib/members/member-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import {
    SyntaxKind,
    isArrayTypeNode,
    isExpressionWithTypeArguments,
    isMethodDeclaration,
    isPropertyDeclaration,
    type ParameterDeclaration,
    type TypeNode,
    type TypeParameterDeclaration,
    type TypeReferenceNode
} from "@typescript/native/ast"
import {
    ModuleScopedFactory,
    ZsCall,
    ZsConstruct,
    ZsConstructor,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsFunction,
    ZsGenericFunction,
    ZsImplements,
    ZsIndexer,
    ZsTypeAlias,
    ZsTypeVar,
    type ZsReferableTypeLike
} from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: MemberContext

function reference(name: string) {
    return tf.createTypeReferenceNode(tf.createIdentifier(name))
}

beforeEach(() => {
    missing.mockReset().mockImplementation(() => {
        throw new Error("Unexpected declaration reference")
    })
    context = new MemberContext(NodeMap.create(missing))
})

it("shares supplied references with expression contexts and member conversion", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const original = reference("Original")
    const replacement = reference("Replacement")
    const bound = context.create(NodeMap.create(missing).set(schema, original))
    const recreated = bound.create(
        NodeMap.create(missing).set(schema, replacement)
    )
    const property = ZsDeclProperty.create("value", schema)

    expect(bound.convert(property)[0].type).toBe(original)
    expect(recreated.convert(property)[0].type).toBe(replacement)
    expect(recreated.createExpressionContext().recurse(schema)).toBe(
        replacement
    )
    expect(missing).not.toHaveBeenCalled()
})

it("preserves metadata names, optionality, and array-valued rest types", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)
    const tuple = z
        .tuple([
            schema.meta({ name: "value", description: "Original description" }),
            schema.optional().meta({ name: "maybe" }),
            schema.meta({ description: "parsed: Details" }),
            z.boolean()
        ])
        .rest(z.array(schema).meta({ name: "restItems" }))

    const parameters: ParameterDeclaration[] =
        context.convertParamsToDeclarations(tuple)

    expect(parameters.map(parameter => parameter.name)).toMatchObject([
        { text: "value" },
        { text: "maybe" },
        { text: "parsed" },
        { text: "arg3" },
        { text: "restItems" }
    ])
    expect(parameters[0].type).toBe(resolved)
    expect(parameters[0].questionToken).toBeUndefined()
    expect(parameters[1].type).toBe(resolved)
    expect(parameters[1].questionToken?.kind).toBe(SyntaxKind.QuestionToken)
    expect(parameters[2].type).toBe(resolved)
    expect(parameters[4].dotDotDotToken?.kind).toBe(SyntaxKind.DotDotDotToken)
    expect(parameters[4].type).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: {
            kind: SyntaxKind.ArrayType,
            elementType: resolved
        }
    })
    expect(missing).toHaveBeenCalledTimes(1)
})

it("resolves type-variable constraints and defaults in declaration order", () => {
    const constraint = ZsTypeAlias.create("Constraint", () => z.string())
    const defaultType = ZsTypeAlias.create("Default", () => z.string())
    const constraintReference = reference("ResolvedConstraint")
    const defaultReference = reference("ResolvedDefault")
    const scoped = context.create(
        NodeMap.create(missing)
            .set(constraint, constraintReference)
            .set(defaultType, defaultReference)
    )
    const variables = [
        ZsTypeVar.create("T").extends(constraint).default(defaultType),
        ZsTypeVar.create("U").default(z.literal("fallback")),
        ZsTypeVar.create("V")
    ]

    const declarations = scoped.convertTypeVarsToDeclarations(variables)

    expect(declarations.map(declaration => declaration.name)).toMatchObject([
        { text: "T" },
        { text: "U" },
        { text: "V" }
    ])
    expect(declarations[0].constraint).toBe(constraintReference)
    expect(declarations[0].defaultType).toBe(defaultReference)
    expect(declarations[1].constraint).toBeUndefined()
    expect(declarations[1].defaultType).toMatchObject({
        kind: SyntaxKind.LiteralType,
        literal: { text: "fallback" }
    })
    expect(declarations[2].constraint).toBeUndefined()
    expect(declarations[2].defaultType).toBeUndefined()
    expect(missing).not.toHaveBeenCalled()
})

it("maps native and generic overloads with resolved signature components", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)
    const native = z.function({
        input: z.tuple([schema.meta({ name: "nativeValue" })]),
        output: z.array(schema)
    })
    const variable = ZsTypeVar.create("T").extends(schema).default(schema)
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).rest(variable.arg).returns(variable.arg)
    )
    const mapper = jest.fn(
        (
            typeParameters: TypeParameterDeclaration[] | undefined,
            parameters: ParameterDeclaration[],
            returnType: TypeNode
        ) => ({ typeParameters, parameters, returnType })
    )

    const mapped = context.convertCallSignaturesToSomethings(
        [context.convertZodFunctionToZsFunction(native.def), generic],
        mapper
    )

    expect(mapper).toHaveBeenCalledTimes(2)
    expect(mapped[0]).toBe(mapper.mock.results[0].value)
    expect(mapped[1]).toBe(mapper.mock.results[1].value)
    expect(mapped[0].typeParameters).toEqual([])
    expect(mapped[0].parameters[0].name).toMatchObject({
        text: "nativeValue"
    })
    expect(mapped[0].parameters[0].type).toBe(resolved)
    expect(mapped[0].returnType.kind).toBe(SyntaxKind.ArrayType)
    if (isArrayTypeNode(mapped[0].returnType)) {
        expect(mapped[0].returnType.elementType).toBe(resolved)
    }
    expect(mapped[1].typeParameters?.[0].constraint).toBe(resolved)
    expect(mapped[1].typeParameters?.[0].defaultType).toBe(resolved)
    expect(mapped[1].parameters[0].type).toBe(mapped[1].returnType)
    expect(mapped[1].returnType).toMatchObject({
        typeName: { text: "T" }
    })
    expect(mapped[1].parameters[1]).toMatchObject({
        dotDotDotToken: { kind: SyntaxKind.DotDotDotToken },
        type: {
            kind: SyntaxKind.ArrayType,
            elementType: mapped[1].returnType
        }
    })
    expect(missing).toHaveBeenCalledTimes(1)
})

it.each(["call", "construct"] as const)(
    "converts ordered %s overloads with generic bindings",
    kind => {
        const schema = ZsTypeAlias.create("Value", () => z.string())
        const resolved = reference("Resolved")
        missing.mockReturnValue(resolved)
        const variable = ZsTypeVar.create("T").extends(schema)
        const overloads = [
            ZsFunction.create(schema).returns(schema),
            ZsGenericFunction.create(
                [variable],
                ZsFunction.create(variable.arg).returns(variable.arg)
            )
        ]
        const member =
            kind === "call"
                ? ZsCall.create(overloads)
                : ZsConstruct.create(overloads)

        const signatures = context.convert(member)

        expect(signatures.map(signature => signature.kind)).toEqual([
            kind === "call"
                ? SyntaxKind.CallSignature
                : SyntaxKind.ConstructSignature,
            kind === "call"
                ? SyntaxKind.CallSignature
                : SyntaxKind.ConstructSignature
        ])
        expect(signatures[0].parameters[0].type).toBe(resolved)
        expect(signatures[0].type).toBe(resolved)
        expect(signatures[1].typeParameters?.[0].constraint).toBe(resolved)
        expect(signatures[1].parameters[0].type).toBe(signatures[1].type)
        expect(signatures[1].type).toMatchObject({
            typeName: { text: "T" }
        })
        expect(missing).toHaveBeenCalledTimes(1)
    }
)

it("resolves indexer keys and values while retaining key metadata", () => {
    const key = ZsTypeAlias.create("Key", () => z.string())
    const value = ZsTypeAlias.create("Value", () => z.number())
    const keyReference = reference("ResolvedKey")
    const valueReference = reference("ResolvedValue")
    const scoped = context.create(
        NodeMap.create(missing)
            .set(key, keyReference)
            .set(value, valueReference)
    )

    const signature = scoped.convert(
        ZsIndexer.create(key.meta({ name: "entry" }), value)
    )

    expect(signature.parameters).toHaveLength(1)
    expect(signature.parameters[0].name).toMatchObject({ text: "entry" })
    expect(signature.parameters[0].type).toBe(keyReference)
    expect(signature.type).toBe(valueReference)
    expect(missing).not.toHaveBeenCalled()
})

it("handles constructors with only an unnamed rest parameter", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)

    const constructor = context.convert(
        ZsConstructor.create(z.tuple([]).rest(schema))
    )

    expect(constructor.parameters).toHaveLength(1)
    expect(constructor.parameters[0]).toMatchObject({
        name: { text: "arg0" },
        dotDotDotToken: { kind: SyntaxKind.DotDotDotToken },
        type: { kind: SyntaxKind.ArrayType, elementType: resolved }
    })
    expect(constructor.body).toBeUndefined()
})

it("resolves heritage references without rebuilding their type arguments", () => {
    const contract = new ModuleScopedFactory().Interface(
        "Contract",
        function* () {}
    )
    const argument = reference("Argument")
    const resolved = tf.createTypeReferenceNode(
        tf.createIdentifier("ImportedContract"),
        [argument]
    )
    const scoped = context.create(
        NodeMap.create(missing).set(contract, resolved)
    )
    const subject = ZsImplements.create(contract, "extends")

    const expression = scoped.getTypeExprForHeritageClause(subject)
    const clause = scoped.convert(subject)

    expect(expression.expression).toBe(resolved.typeName)
    expect(expression.typeArguments?.[0]).toBe(argument)
    expect(clause.token).toBe(SyntaxKind.ExtendsKeyword)
    expect(clause.types).toHaveLength(1)
    const element = clause.types[0]
    expect(element.kind).toBe(SyntaxKind.ExpressionWithTypeArguments)
    if (isExpressionWithTypeArguments(element)) {
        expect(element.expression).toBe(resolved.typeName)
        expect(element.typeArguments?.[0]).toBe(argument)
    }
    expect(missing).not.toHaveBeenCalled()
})

it("resolves generic heritage through instantiation expression cases", () => {
    const factory = new ModuleScopedFactory()
    const generic = factory.forall("T").Interface("Contract", function* () {})
    const resolved = reference("ImportedContract")
    const scoped = context.create(
        NodeMap.create(missing).set(generic, resolved)
    )
    const instance = generic.make(z.array(z.string()))
    const subject = ZsImplements.create(instance, "extends")

    const clause = scoped.convert(subject)

    expect(clause.token).toBe(SyntaxKind.ExtendsKeyword)
    expect(clause.types[0]).toMatchObject({
        expression: { text: "ImportedContract" }
    })
    expect(
        clause.types[0].typeArguments?.map(argument => argument)
    ).toMatchObject([
        {
            kind: SyntaxKind.ArrayType,
            elementType: { kind: SyntaxKind.StringKeyword }
        }
    ])
    expect(missing).not.toHaveBeenCalled()
})
it("converts property signatures to empty declarations without losing flags", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)
    const [signature] = context.convert(
        ZsDeclProperty.create("value", schema.optional().readonly()).access(
            "private"
        )
    )

    const declaration = context.convertSignatureToEmptyDeclaration(signature)

    expect(declaration.kind).toBe(SyntaxKind.PropertyDeclaration)
    expect(declaration.name).toBe(signature.name)
    expect(declaration.postfixToken).toBe(signature.postfixToken)
    expect(declaration.postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
    expect(declaration.type).toBe(resolved)
    expect(declaration.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.PrivateKeyword,
        SyntaxKind.ReadonlyKeyword
    ])
    if (isPropertyDeclaration(declaration)) {
        expect(declaration.initializer).toBeUndefined()
    }
})

it("converts generic method signatures to declarations without a body", () => {
    const schema = ZsTypeAlias.create("Value", () => z.string())
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)
    const variable = ZsTypeVar.create("T").extends(schema)
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).rest(variable.arg).returns(schema)
    )
    const [signature] = context.convert(
        ZsDeclMethod.create("run", [generic]).access("protected")
    )

    const declaration = context.convertSignatureToEmptyDeclaration(signature)

    expect(declaration.kind).toBe(SyntaxKind.MethodDeclaration)
    expect(declaration.name).toBe(signature.name)
    expect(declaration.postfixToken).toBe(signature.postfixToken)
    expect(declaration.postfixToken).toBeUndefined()
    expect(declaration.type).toBe(resolved)
    expect(declaration.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ProtectedKeyword
    ])
    if (isMethodDeclaration(declaration)) {
        expect(declaration.typeParameters?.[0]).toBe(
            signature.typeParameters?.[0]
        )
        expect(declaration.parameters).toHaveLength(2)
        expect(declaration.parameters[0]).toBe(signature.parameters[0])
        expect(declaration.parameters[1]).toBe(signature.parameters[1])
        expect(declaration.body).toBeUndefined()
    }
})

it.each(["regular", "rest"])(
    "rejects invalid name metadata on %s parameters",
    kind => {
        const schema = z.string().meta({ name: 42 })
        const tuple =
            kind === "regular" ? z.tuple([schema]) : z.tuple([]).rest(schema)

        expect(() => context.convertParamsToDeclarations(tuple)).toThrow(
            new TypeError("Parameter metadata name must be a string")
        )
        expect(missing).not.toHaveBeenCalled()
    }
)

it.each(["parameter", "return"])(
    "propagates %s resolution failures before invoking the signature mapper",
    kind => {
        const schema = ZsTypeAlias.create("Value", () => z.string())
        const error = new Error("Cannot resolve Value")
        missing.mockImplementation(() => {
            throw error
        })
        const signature = ZsFunction.create(
            kind === "parameter" ? schema : z.string()
        ).returns(kind === "return" ? schema : z.string())
        const mapper = jest.fn()

        expect(() =>
            context.convertZsFunctionToSomething(signature, mapper)
        ).toThrow(error)
        expect(mapper).not.toHaveBeenCalled()
        expect(missing).toHaveBeenCalledWith(schema)
    }
)
