import { testOwner } from "./test-owner.js"
import { tf } from "@lib/utils/tf"
import {
    getAccess,
    getOptional,
    getPropertyModifiers,
    getReadonly,
    getTypeVarModifiers,
    toVarianceToken
} from "@lib/utils/tokens"
import { SyntaxKind } from "@typescript/native/ast"
import { ZsProperty, ZsTypeVar } from "@zenesis/schema"
import { z } from "zod"

it.each([
    { access: "", readonly: false, kinds: [] },
    { access: "public", readonly: false, kinds: [SyntaxKind.PublicKeyword] },
    {
        access: "private",
        readonly: false,
        kinds: [SyntaxKind.PrivateKeyword]
    },
    {
        access: "protected",
        readonly: true,
        kinds: [SyntaxKind.ProtectedKeyword, SyntaxKind.ReadonlyKeyword]
    },
    {
        access: "public",
        readonly: true,
        kinds: [SyntaxKind.PublicKeyword, SyntaxKind.ReadonlyKeyword]
    },
    {
        access: undefined,
        readonly: true,
        kinds: [SyntaxKind.ReadonlyKeyword]
    }
] as const)(
    "builds property modifiers for access=$access and readonly=$readonly",
    ({ access, readonly, kinds }) => {
        const property = ZsProperty.create(z.string()).Declare("value", testOwner)
        property.def.access = access as typeof property.def.access
        const token = readonly
            ? tf.createToken(SyntaxKind.ReadonlyKeyword)
            : undefined

        expect(
            getPropertyModifiers(property, token).map(modifier => modifier.kind)
        ).toEqual(kinds)
    }
)

it.each([
    { constant: false, variance: "", kinds: [] },
    { constant: true, variance: "", kinds: [SyntaxKind.ConstKeyword] },
    { constant: false, variance: "in", kinds: [SyntaxKind.InKeyword] },
    { constant: false, variance: "out", kinds: [SyntaxKind.OutKeyword] },
    {
        constant: true,
        variance: "inout",
        kinds: [
            SyntaxKind.ConstKeyword,
            SyntaxKind.InKeyword,
            SyntaxKind.OutKeyword
        ]
    }
] as const)(
    "preserves const=$constant and variance=$variance modifier order",
    ({ constant, variance, kinds }) => {
        const variable = ZsTypeVar.create("T")
            .const(constant)
            .variance(variance)

        expect(
            getTypeVarModifiers(variable).map(modifier => modifier.kind)
        ).toEqual(kinds)
    }
)

it.each([
    {
        state: null,
        readonlyKind: undefined,
        optionalKind: undefined
    },
    {
        state: "normal",
        readonlyKind: SyntaxKind.ReadonlyKeyword,
        optionalKind: SyntaxKind.QuestionToken
    },
    {
        state: "+",
        readonlyKind: SyntaxKind.PlusToken,
        optionalKind: SyntaxKind.PlusToken
    },
    {
        state: "-",
        readonlyKind: SyntaxKind.MinusToken,
        optionalKind: SyntaxKind.MinusToken
    }
] as const)(
    "converts $state into readonly and optional modifier tokens",
    ({ state, readonlyKind, optionalKind }) => {
        expect(getReadonly(state)?.kind).toBe(readonlyKind)
        expect(getOptional(state)?.kind).toBe(optionalKind)
    }
)

it.each([
    { name: "access", convert: getAccess, message: "Unknown access invalid" },
    {
        name: "variance",
        convert: toVarianceToken,
        message: "Unknown variance invalid"
    },
    {
        name: "readonly",
        convert: getReadonly,
        message: "Unknown readonly state: invalid"
    },
    {
        name: "optional",
        convert: getOptional,
        message: "Unknown optional state: invalid"
    }
])("rejects invalid $name modifiers", ({ convert, message }) => {
    expect(() => {
        // @ts-expect-error Invalid modifiers must also be rejected at runtime.
        return convert("invalid")
    }).toThrow(message)
})
