import { ZsDeclKind } from "./kinds.js"
import type { ZsTypeAlias } from "./type-alias/type-alias.js"
import type { ZsClass } from "./class/class.js"
import type { ZsInterface } from "./interface/interface.js"
import type { ZsEnum } from "./enum/enum.js"
import type { ZsValue } from "./value/value.js"
import type { ZsGenericClass } from "./generic-class/generic-class.js"
import type { ZsGenericInterface } from "./generic-interface/generic-interface.js"
import type { ZsGenericTypeAlias } from "./generic-type-alias/generic-type-alias.js"
import type { ZsExternalImport } from "../modules/external-module/external-import.js"
import type { ZsTypeArg } from "../core/generics/type-arg.js"

export abstract class ZsDeclarationNodeTable {
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.GenericClass]!: ZsGenericClass;
    [ZsDeclKind.GenericInterface]!: ZsGenericInterface;
    [ZsDeclKind.GenericTypeAlias]!: ZsGenericTypeAlias;
    [ZsDeclKind.ExternalImport]!: ZsExternalImport;
    [ZsDeclKind.TypeArg]!: ZsTypeArg
}
