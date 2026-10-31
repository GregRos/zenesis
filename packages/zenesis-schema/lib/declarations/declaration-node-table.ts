import { ZsModuleDeclKind } from "../core/declaration-kind"
import { ZsGeneric } from "../generics/generic"
import { ZsTypeAlias } from "./alias"
import { ZsClass } from "./classlike/class"
import { ZsInterface } from "./classlike/interface"
import { ZsEnum } from "./enum"
import { ZsValue } from "./value"

export abstract class ZsDeclarationNodeTable {
    [ZsModuleDeclKind.Class]!: ZsClass;
    [ZsModuleDeclKind.Interface]!: ZsInterface;
    [ZsModuleDeclKind.Enum]!: ZsEnum;
    [ZsModuleDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsModuleDeclKind.Value]!: ZsValue;
    [ZsModuleDeclKind.Generic]!: ZsGeneric
}
