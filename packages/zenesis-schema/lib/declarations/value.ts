import {
    Ref_SchemaDefOf as ZodTypeAny,
    type Ref_SchemaKind
} from "../core/types"
import { ZsModuleDeclKind } from "../core/declaration-kind"
import { ZsStructural } from "../core/misc-node"
import type { MemberOwners } from "../members/common"
import type { DeclarationOwners } from "./common"

export enum ZsValueKind {
    const = "const",
    let = "let",
    var = "var",
    function = "function"
}
export interface ZsValueDef<
    Owner extends DeclarationOwners,
    Annotation extends Ref_SchemaKind
> {
    owner: Owner
    declType: ZsModuleDeclKind.Value
    name: string
    style: ZsValueKind
    annotation: Annotation
    describe?: string
}

export class ZsValue<
    Owner extends DeclarationOwners = DeclarationOwners,
    Annotation extends Ref_SchemaKind = Ref_SchemaKind
> extends ZsStructural<ZsValueDef<Owner, Annotation>> {
    readonly annotation = this.def.annotation

    readonly name = this.def.name

    static create<
        Owner extends DeclarationOwners,
        Annotation extends ZodTypeAny = ZodTypeAny
    >(owner: Owner, name: string, kind: ZsValueKind, annotation: Annotation) {
        return new ZsValue({
            declType: ZsModuleDeclKind.Value,
            name,
            style: kind,
            owner,
            annotation
        })
    }
}
