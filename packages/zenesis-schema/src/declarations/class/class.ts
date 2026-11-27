import type { $Has_MemberShape, $Has_ClassShape } from "../../core/bases/constraints.js"
import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import { ZsOwnedMonoType } from "../../core/bases/schema/mono-type.js"
import { MemberFactory } from "../body/member-factory.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import { ZsMemberProvider, type MemberProducer } from "../body/member-provider.js"
import type { $MembersShape, ZsDeclarationDef } from "../shared.js"
import type { ZsClassAttrs } from "./builder.js"
import { ZsClassBuilder } from "./builder.js"

export interface ZsClassDef<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null
> extends ZsDeclarationDef,
        ZsClassAttrs<Members, Abstract, Parent> {
    name: Name
    zsType: ZsDeclKind.Class
}

export class ZsClass<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null
> extends ZsOwnedMonoType<
    $MembersShape<Members>,
    ZsClassDef<Name, Members, Abstract, Parent> & { type: "custom" }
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
    child(producer: MemberProducer<ZsClass, $Has_MemberShape>) {
        return new ZsClassBuilder(
            {
                members: new ZsMemberProvider({
                    produce: producer
                }),
                abstract: false,
                parent: this
            },
            {}
        )
    }

    static create<Members extends $Has_MemberShape>(
        producer: (this: MemberFactory<ZsClass>) => Iterable<Members>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create(({ owner, parent }: ZsProducerContext<ZsClass>) =>
            producer.call(new MemberFactory(parent, owner))
        )

        return new ZsClassBuilder<Members, false, null>(
            {
                abstract: false,
                members: base,
                parent: null
            },
            { owner }
        )
    }
}
