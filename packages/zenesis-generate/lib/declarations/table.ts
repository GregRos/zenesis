import { ZsModuleDeclKind } from "@zenesis/schema"
import {
    ClassDeclaration,
    EnumDeclaration,
    FunctionDeclaration,
    InterfaceDeclaration,
    TypeAliasDeclaration,
    VariableStatement
} from "typescript/ast"

export abstract class ZsToTsDeclTable {
    [ZsModuleDeclKind.Class]!: ClassDeclaration;
    [ZsModuleDeclKind.Interface]!: InterfaceDeclaration;
    [ZsModuleDeclKind.Enum]!: EnumDeclaration;
    [ZsModuleDeclKind.TypeAlias]!: TypeAliasDeclaration;
    [ZsModuleDeclKind.Value]!: FunctionDeclaration | VariableStatement;
    [ZsModuleDeclKind.Generic]!: this[
        | ZsModuleDeclKind.Class
        | ZsModuleDeclKind.Interface
        | ZsModuleDeclKind.TypeAlias]
}
