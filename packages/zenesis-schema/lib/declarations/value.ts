import { type Ref_SchemaKind } from "../core/types"
import { declarationIds } from "../core/id-provider"
import { ZsDeclKind } from "../core/declaration-kind"
import { ZsStructural } from "../core/misc-node"
import type { ZsMonoLike } from "../core/mono-type"
import type { ZsDeclarationDef } from "./common"

export enum ZsValueKind {
    const = "const",
    let = "let",
    var = "var",
    function = "function"
}
export interface ZsValueDef<Annotation extends Ref_SchemaKind>
    extends ZsDeclarationDef {
    type: ZsDeclKind.Value
    name: string
    style: ZsValueKind
    annotation: Annotation
    describe?: string
}

export class ZsValue<
    Annotation extends Ref_SchemaKind = Ref_SchemaKind
> extends ZsStructural<ZsValueDef<Annotation>> {
    readonly annotation = this.def.annotation

    readonly name = this.def.name

    static create<Annotation extends ZsMonoLike = ZsMonoLike>(
        name: string,
        kind: ZsValueKind,
        annotation: Annotation
    ) {
        return new ZsValue({
            id: declarationIds.next(),
            type: ZsDeclKind.Value,
            name,
            style: kind,
            annotation
        })
    }
}
