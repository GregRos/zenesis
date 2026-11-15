import { ZsExportableTypeDef } from "../../core/types.js"
import { declarationIds } from "../../core/id-provider.js"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import { ZsMonoType } from "../../core/mono-type.js"
import { $CombinedObjectType } from "../../core/operators.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsShapedRef } from "../../core/types.js"
import { ZsConstructor } from "../../members/constructor.js"
import { ZsMemberBody, type Ref_ZsClassBody } from "./class-body.js"
import { ZsInterfaceItem, type ZsClasslikeItem } from "./interface.js"

export interface ZsClassDef<
    Name extends string,
    Parent extends ZsShapedRef | null,
    Body extends ZsMemberBody
> extends ZsExportableTypeDef {
    name: Name
    zsType: ZsTypeKind.ZsClass
    body: Body
    parent: Parent
    abstract: boolean
}
export type ZsClassItem = ZsClasslikeItem | ZsConstructor

export class ZsClass<
    Name extends string = string,
    Parent extends ZsShapedRef | null = ZsShapedRef | null,
    Body extends ZsMemberBody = ZsMemberBody
> extends ZsMonoType<
    $CombinedObjectType<
        Body["shape"],
        Parent extends { shape: any } ? Parent["shape"] : {}
    >,
    ZsClassDef<Name, Parent, Body>
> {
    readonly name = this.def.name

    get actsLike() {
        if (this.def.parent != null) {
            return this.def.body.schema.and(this.def.parent) as any
        }
        return this.def.body.schema
    }

    readonly body = this.def.body
    get shape(): Body["shape"] {
        return this.def.body.shape
    }

    abstract(yes = true) {
        this.def.abstract = yes
        return this
    }

    static create<Name extends string, Memberable extends ZsClassItem>(
        name: Name,
        body: ZsMemberBody<Memberable>
    ) {
        const result = new ZsClass({
            id: declarationIds.next(),
            name,
            zsType: ZsTypeKind.ZsClass,
            abstract: false,
            body,
            parent: null
        })
        return result
    }
}
