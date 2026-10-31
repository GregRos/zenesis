import { ZsTypeDef } from "../../core/types"
import type { DeclarationOwners } from "../../declarations/common"
import { ZsModuleDeclKind } from "../../core/declaration-kind"
import { ZsMonoType } from "../../core/mono-type"
import { getCombinedType } from "../../core/operators"
import { ZsTypeKind } from "../../core/type-kind"
import { ZsImplements } from "../../members/implements"
import { ZsIndexer } from "../../members/indexer"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import { ZsClassBody } from "./class-body"
import type { ZsClassItem } from "../.."

export interface ZsInterfaceDef<
    Owner extends DeclarationOwners,
    Name extends string,
    Body extends ZsClassBody
> extends ZsTypeDef {
    owner: Owner
    name: Name
    declType: ZsModuleDeclKind.Interface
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
    Owner extends DeclarationOwners = DeclarationOwners,
    Name extends string = string,
    Body extends ZsClassBody<ZsInterfaceItem> = ZsClassBody<ZsInterfaceItem>
> extends ZsMonoType<
    getCombinedType<Body["shape"]>,
    ZsInterfaceDef<Owner, Name, Body>
> {
    readonly name = this.def.name
    readonly body = this.def.body
    get actsLike() {
        return this.def.body.schema
    }

    get shape() {
        return this.def.body.shape
    }

    static create<
        Owner extends DeclarationOwners,
        Name extends string,
        Memberable extends ZsClassItem
    >(owner: Owner, name: Name, body: ZsClassBody<Memberable>) {
        const result = new ZsInterface({
            owner,
            name,
            declType: ZsModuleDeclKind.Interface,
            type: ZsTypeKind.ZsInterface,
            body
        })
        return result
    }
}
