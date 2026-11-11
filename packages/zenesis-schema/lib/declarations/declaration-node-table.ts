import { ZsDeclKind } from "../core/declaration-kind.js"
import { ZsGeneric } from "../generics/generic.js"
import { ZsTypeAlias } from "./alias.js"
import { ZsClass } from "./classlike/class.js"
import { ZsInterface } from "./classlike/interface.js"
import { ZsEnum } from "./enum.js"
import { ZsValue } from "./value.js"

export abstract class ZsDeclarationNodeTable {
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.Generic]!: ZsGeneric
}
