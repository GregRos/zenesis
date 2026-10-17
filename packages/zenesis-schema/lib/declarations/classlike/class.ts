import { ZsTypeDef } from "../../core/types"
import { ZsModuleDeclKind } from "../../core/declaration-kind"
import { ZsMonoType } from "../../core/mono-type"
import { getCombinedType } from "../../core/operators"
import { ZsTypeKind } from "../../core/type-kind"
import { ZsShapedRef } from "../../core/types"
import { ZsDeclConstructor } from "../../members/constructor"
import { ZsClassBody } from "./class-body"
import { ZsInterfaceItem } from "./interface"

export interface ZsClassDef<
    Name extends string,
    Parent extends ZsShapedRef | null,
    Body extends ZsClassBody
> extends ZsTypeDef {
    name: Name
    declName: ZsModuleDeclKind.ZsClass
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
    readonly declaration = "class"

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
            declName: ZsModuleDeclKind.ZsClass,
            type: ZsTypeKind.ZsClass,
            abstract: false,
            body: body,
            parent: this
        })
    }

    static create<Name extends string, Memberable extends ZsClassItem>(
        name: Name,
        body: ZsClassBody<Memberable>
    ) {
        const result = new ZsClass({
            name,
            declName: ZsModuleDeclKind.ZsClass,
            type: ZsTypeKind.ZsClass,
            abstract: false,
            body,
            parent: null
        })
        return result
    }
}
