import { _getHeritageClause } from "@lib/utils/get-heritage-clause"
import { tf } from "@lib/utils/tf"
import { SyntaxKind } from "@typescript/native/ast"
import { ModuleScopedFactory, ZsImplements } from "@zenesis/schema"

const contract = new ModuleScopedFactory().Interface(
    "Contract",
    function* () {}
)

it.each([
    { kind: "extends", token: SyntaxKind.ExtendsKeyword },
    { kind: "implements", token: SyntaxKind.ImplementsKeyword }
] as const)(
    "builds $kind clauses without rebuilding resolved expressions",
    ({ kind, token }) => {
        const expression = tf.createExpressionWithTypeArguments(
            tf.createIdentifier("Contract"),
            [tf.createKeywordTypeNode(SyntaxKind.StringKeyword)]
        )
        const clause = _getHeritageClause(
            ZsImplements.create(contract, kind),
            expression
        )

        expect(clause.token).toBe(token)
        expect(clause.types).toHaveLength(1)
        expect(clause.types[0]).toBe(expression)
    }
)

it("rejects unknown heritage kinds", () => {
    const subject = ZsImplements.create(contract, "implements")
    // @ts-expect-error Simulate an invalid external definition at runtime.
    subject.def.kind = "unknown"
    const expression = tf.createExpressionWithTypeArguments(
        tf.createIdentifier("Contract")
    )

    expect(() => _getHeritageClause(subject, expression)).toThrow(
        "Unknown heritage type"
    )
})
