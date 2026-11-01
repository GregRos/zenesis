import { ZsDeclKind } from "../core/declaration-kind"
import { ZsGeneric } from "../generics/generic"
import { ZsTypeAlias } from "./alias"
import { ZsClass } from "./classlike/class"
import { ZsInterface } from "./classlike/interface"
import { ZsEnum } from "./enum"
import { ZsValue } from "./value"

export abstract class ZsDeclarationNodeTable {
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.Generic]!: ZsGeneric
}
