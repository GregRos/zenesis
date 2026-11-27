import type { $Has_MemberShape, $Has_ClassShape } from "../../core/bases/constraints.js"
import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import { ZsOwnedMonoType } from "../../core/bases/schema/mono-type.js"
import { MemberFactory } from "../body/member-factory.js"
import { ZsMemberProvider } from "../body/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import type { $MembersShape, ZsDeclarationDef } from "../shared.js"
import type { ZsInterfaceAttrs } from "./builder.js"
import { ZsInterfaceBuilder } from "./builder.js"

export interface ZsInterfaceDef<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[]
> extends ZsDeclarationDef,
        ZsInterfaceAttrs<Members, Extends> {
    name: Name
    zsType: ZsDeclKind.Interface
}

export class ZsInterface<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[]
> extends ZsOwnedMonoType<
    $MembersShape<Members>,
    ZsInterfaceDef<Name, Members, Extends> & { type: "custom" }
> {
    declare [__INTERNAL__]: { classShape: $MembersShape<Members> }
    get name() {
        return this.def.name
    }

    @doddlify
    get body() {
        return this.def.members.provide(this)
    }
    get members() {
        return this.body.members
    }
    protected [__VALIDATES_LIKE__]() {
        return this.body.resolveValidator()
    }

    static create<Members extends $Has_MemberShape>(
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create(({ owner, parent }: ZsProducerContext<ZsInterface>) =>
            producer.call(new MemberFactory(parent, owner))
        )

        return new ZsInterfaceBuilder<Members, []>(
            {
                members: base,
                extends: []
            },
            { owner }
        )
    }
}
