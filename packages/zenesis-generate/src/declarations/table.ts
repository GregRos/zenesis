import { ZsDeclKind } from "@zenesis/schema"
import {
    ClassDeclaration,
    EnumDeclaration,
    FunctionDeclaration,
    InterfaceDeclaration,
    TypeAliasDeclaration,
    VariableStatement
} from "@typescript/native/ast"

export abstract class ZsToTsDeclTable {
    [ZsDeclKind.Class]!: ClassDeclaration;
    [ZsDeclKind.Interface]!: InterfaceDeclaration;
    [ZsDeclKind.Enum]!: EnumDeclaration;
    [ZsDeclKind.TypeAlias]!: TypeAliasDeclaration;
    [ZsDeclKind.Value]!: FunctionDeclaration | VariableStatement;
    [ZsDeclKind.GenericClass]!: ClassDeclaration;
    [ZsDeclKind.GenericInterface]!: InterfaceDeclaration;
    [ZsDeclKind.GenericTypeAlias]!: TypeAliasDeclaration
}
