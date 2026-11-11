import { ZsExportableTypeDef } from "../../core/types.js"
import { declarationIds } from "../../core/id-provider.js"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import { ZsMonoType } from "../../core/mono-type.js"
import { getCombinedType } from "../../core/operators.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsShapedRef } from "../../core/types.js"
import { ZsDeclConstructor } from "../../members/constructor.js"
import { ZsClassBody, type Ref_ZsClassBody } from "./class-body.js"
import { ZsInterfaceItem } from "./interface.js"

export interface ZsClassDef<
    Name extends string,
    Parent extends ZsShapedRef | null,
    Body extends ZsClassBody
> extends ZsExportableTypeDef {
    name: Name
    type: ZsTypeKind.ZsClass
    body: Body
    parent: Parent
    abstract: boolean
}
export type ZsClassItem = ZsInterfaceItem | ZsDeclConstructor

export class ZsClass<
    Name extends string = string,
    Parent extends ZsShapedRef | null = ZsShapedRef | null,
    Body extends ZsClassBody = ZsClassBody
> extends ZsMonoType<
    getCombinedType<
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
        return new ZsClass({
            ...this.def,
            abstract: yes
        })
    }

    child<Name2 extends string, Body2 extends ZsClassBody>(
        name: Name2,
        body: Body2
    ) {
        return new ZsClass({
            ...ZsClass.create(name, body).def,
            parent: this
        })
    }

    static create<Name extends string, Memberable extends ZsClassItem>(
        name: Name,
        body: ZsClassBody<Memberable>
    ) {
        const result = new ZsClass({
            id: declarationIds.next(),
            name,
            type: ZsTypeKind.ZsClass,
            abstract: false,
            body,
            parent: null
        })
        return result
    }
}
