import { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { ZsGeneric } from "../generics/generic.js"
import { ZsTypeAlias } from "./alias.js"
import { ZsClass } from "./classlike/class.js"
import { ZsInterface } from "./classlike/interface.js"
import { ZsEnum } from "./enum.js"
import { ZsValue } from "./value.js"
import { ZsExternalImport } from "../containers/foreign-import.js"
import { ZsTypeArg } from "../generics/type-arg.js"
import { ZsGenericClass } from "../_new_2/declarations/generic-class/generic-class.js"
import { ZsGenericInterface } from "../_new_2/declarations/generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../_new_2/declarations/generic-type-alias/generic-type-alias.js"

export abstract class ZsDeclarationNodeTable {
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.Generic]!: ZsGeneric
    [ZsDeclKind.GenericClass]!: ZsGenericClass
    [ZsDeclKind.GenericInterface]!: ZsGenericInterface
    [ZsDeclKind.GenericTypeAlias]!: ZsGenericTypeAlias
    [ZsDeclKind.ExternalImport]!: ZsExternalImport
    [ZsDeclKind.TypeArg]!: ZsTypeArg
}
