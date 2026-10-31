import type { ZsModuleDeclKind } from "../core/declaration-kind"
import type { ZsModuleKind } from "../core/type-kind"
import type { Ref_SchemaKind } from "../core/types"

export type DeclarationOwners = Ref_SchemaKind<
    ZsModuleKind.External | ZsModuleKind.File | ZsModuleKind.Namespace
>

export interface ZsDeclarationDef<
    Owner extends DeclarationOwners = DeclarationOwners
> {
    declType: ZsModuleDeclKind
    owner: Owner
}
