import {
    ExpressionWithTypeArguments,
    HeritageClause,
    SyntaxKind
} from "@typescript/native/ast"
import { ZsImplements, zenesisError } from "@zenesis/schema"
import { tf } from "./tf.js"

export function _getHeritageClause(
    subject: ZsImplements,
    typeExpr: ExpressionWithTypeArguments
): HeritageClause {
    if (subject.def.kind === "extend") {
        return tf.createHeritageClause(SyntaxKind.ExtendsKeyword, [typeExpr])
    } else if (subject.def.kind === "auto implement") {
        return tf.createHeritageClause(SyntaxKind.ImplementsKeyword, [typeExpr])
    }
    throw zenesisError({
        code: "UnknownHeritageType",
        message: "Unknown heritage type"
    })
}
