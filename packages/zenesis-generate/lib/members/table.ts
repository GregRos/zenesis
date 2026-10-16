import { ZsMemberKind } from "@zenesis/schema"
import {
    CallSignatureDeclaration,
    ConstructSignatureDeclaration,
    ConstructorDeclaration,
    HeritageClause,
    IndexSignatureDeclaration,
    MethodSignatureDeclaration,
    PropertySignatureDeclaration
} from "typescript/ast"
export abstract class ZsToTsMemberTable {
    [ZsMemberKind.ZsCallSignature]!: CallSignatureDeclaration[];
    [ZsMemberKind.ZsProperty]!: (
        | PropertySignatureDeclaration
        | MethodSignatureDeclaration
    )[];
    [ZsMemberKind.ZsIndexer]!: IndexSignatureDeclaration;
    [ZsMemberKind.ZsConstructor]!: ConstructorDeclaration;
    [ZsMemberKind.ZsConstructSignature]!: ConstructSignatureDeclaration[];
    [ZsMemberKind.ZsImplements]!: HeritageClause
}
