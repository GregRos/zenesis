import { ZsTypeDef } from "../../core/types"
import { ZsModuleDeclKind } from "../../core/declaration-kind"
import { ZsMonoType } from "../../core/mono-type"
import { getCombinedType } from "../../core/operators"
import { ZsTypeKind } from "../../core/type-kind"
import { ZsShapedRef } from "../../core/types"
import { ZsDeclConstructor } from "../../members/constructor"
import { ZsClassBody, type Ref_ZsClassBody } from "./class-body"
import { ZsInterfaceItem } from "./interface"
import type { DeclarationOwners } from "../common"

export interface ZsClassDef<
    Owner extends DeclarationOwners,
    Name extends string,
    Parent extends ZsShapedRef | null,
    Body extends Ref_ZsClassBody
> extends ZsTypeDef {
    name: Name
    declType: ZsModuleDeclKind.Class
    type: ZsTypeKind.ZsClass
    body: Body
    parent: Parent
    abstract: boolean
    owner: Owner
}
export type ZsClassItem = ZsInterfaceItem | ZsDeclConstructor

export class ZsClass<
    Owner extends DeclarationOwners = DeclarationOwners,
    Name extends string = string,
    Parent extends ZsShapedRef | null = ZsShapedRef | null,
    Body extends Ref_ZsClassBody = Ref_ZsClassBody
> extends ZsMonoType<
    getCombinedType<
        Body["shape"],
        Parent extends { shape: any } ? Parent["shape"] : {}
    >,
    ZsClassDef<Owner, Name, Parent, Body>
> {
    readonly name = this.def.name

    get actsLike() {
        return this.def.body.schema
    }

    readonly body = this.def.body
    get shape() {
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
            name: name,
            declType: ZsModuleDeclKind.Class,
            type: ZsTypeKind.ZsClass,
            abstract: false,
            body: body,
            parent: this,
            owner: this.def.owner
        })
    }

    static create<
        Owner extends DeclarationOwners,
        Name extends string,
        Memberable extends ZsClassItem
    >(owner: Owner, name: Name, body: ZsClassBody<Memberable>) {
        const result = new ZsClass({
            name,
            declType: ZsModuleDeclKind.Class,
            type: ZsTypeKind.ZsClass,
            abstract: false,
            body,
            parent: null,
            owner
        })
        return result
    }
}
