import { ZsTypeDef } from "../../core/types"
import { ZsModuleDeclKind } from "../../core/declaration-kind"
import { ZsMonoType } from "../../core/mono-type"
import { getCombinedType } from "../../core/operators"
import { ZsTypeKind } from "../../core/type-kind"
import { ZsImplements } from "../../members/implements"
import { ZsIndexer } from "../../members/indexer"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import { ZsClassBody } from "./class-body"

export interface ZsInterfaceDef<Name extends string, Body extends ZsClassBody>
    extends ZsTypeDef {
    name: Name
    declName: ZsModuleDeclKind.ZsInterface
    type: ZsTypeKind.ZsInterface
    body: Body
}
export type ZsClasslikeItem =
    | ZsImplements
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsIndexer
export type ZsInterfaceItem = ZsClasslikeItem
export class ZsInterface<
    Name extends string = string,
    Body extends ZsClassBody<ZsInterfaceItem> = ZsClassBody<ZsInterfaceItem>
> extends ZsMonoType<
    getCombinedType<Body["shape"]>,
    ZsInterfaceDef<Name, Body>
> {
    readonly declaration = "interface"
    readonly name = this.def.name
    readonly body = this.def.body
    get actsLike() {
        return this.def.body.schema
    }

    get shape() {
        return this.def.body.shape
    }

    static create<Name extends string, Memberable extends ZsInterfaceItem>(
        name: Name,
        body: ZsClassBody
    ) {
        const result = new ZsInterface({
            name,
            declName: ZsModuleDeclKind.ZsInterface,
            type: ZsTypeKind.ZsInterface,
            body
        })
        return result
    }
}
