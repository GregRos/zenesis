import { type Ref_SchemaKind } from "../core/types.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsDeclKind } from "../core/declaration-kind.js"
import { ZsStructural } from "../core/misc-node.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import type { ZsDeclarationDef } from "./common.js"

export enum ZsValueKind {
    const = "const",
    let = "let",
    var = "var",
    function = "function"
}
export interface ZsValueDef<Annotation extends Ref_SchemaKind>
    extends ZsDeclarationDef {
    zsType: ZsDeclKind.Value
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
            zsType: ZsDeclKind.Value,
            name,
            style: kind,
            annotation
        })
    }
}
