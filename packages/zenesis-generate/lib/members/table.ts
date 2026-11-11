import { ZsMemberKind } from "@zenesis/schema"
import {
    CallSignatureDeclaration,
    ConstructSignatureDeclaration,
    ConstructorDeclaration,
    HeritageClause,
    IndexSignatureDeclaration,
    MethodSignatureDeclaration,
    PropertySignatureDeclaration
} from "@typescript/native/ast"
export abstract class ZsToTsMemberTable {
    [ZsMemberKind.CallSignature]!: CallSignatureDeclaration[];
    [ZsMemberKind.Property]!: PropertySignatureDeclaration[];
    [ZsMemberKind.Method]!: MethodSignatureDeclaration[];
    [ZsMemberKind.Indexer]!: IndexSignatureDeclaration;
    [ZsMemberKind.Constructor]!: ConstructorDeclaration;
    [ZsMemberKind.ConstructSignature]!: ConstructSignatureDeclaration[];
    [ZsMemberKind.Implements]!: HeritageClause
}
