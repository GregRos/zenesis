import { doddlify } from "doddle"
import { ZsMonoType } from "../../../core/mono-type.js"
import {
    CLASS_SHAPE,
    type ZsClassShaped,
    type ZsDeclarationDef
} from "../../base.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../members/provider/factory.js"
import { ZsMemberProvider } from "../../members/provider/provider.js"
import type { $MembersShape } from "../shared.js"
import type { ZsInterfaceAttrs } from "./shared.js"
import { ZsInterfaceBuilder } from "./builder.js"

export interface ZsInterfaceDef<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> extends ZsDeclarationDef,
        ZsInterfaceAttrs<Members, Extends> {
    name: Name
}

export class ZsInterface<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> extends ZsMonoType<
    $MembersShape<Members>,
    ZsInterfaceDef<Name, Members, Extends> & { type: "custom" }
> {
    declare [CLASS_SHAPE]: this["_zod"]["output"]
    @doddlify
    get body() {
        return this.def.members.provide(this)
    }
    get members() {
        return this.body.members
    }
    get actsLike() {
        return this.body.schema
    }

    static create<Members extends ZsMemberShaped>(
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>
    ) {
        const base = ZsMemberProvider.create((self: ZsInterface) =>
            producer.call(new MemberFactory(self))
        )

        return new ZsInterfaceBuilder<Members, []>({
            members: base,
            extends: []
        })
    }
}
