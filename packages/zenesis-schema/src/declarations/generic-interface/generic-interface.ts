import type { $Has_MemberShape, $Has_ClassShape } from "../../core/bases/constraints.js"
import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import type { ZsTypeVar, ZsTypeVars } from "../../core/generics/type-var.js"
import { getTypeArgObject } from "../../core/generics/type-arg.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import { MemberFactory } from "../body/member-factory.js"
import { ZsMemberProvider } from "../body/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import type { GenericMemberProducer } from "../generic-class/generic-class.js"
import type { $MembersShape, ZsDeclarationDef } from "../shared.js"
import type { ZsGenericInterfaceAttrs } from "./builder.js"
import { ZsGenericInterfaceBuilder } from "./builder.js"
import { _ZsInstantiation, type $MakeFunction } from "../../expressions/generic/instantiation.js"

export interface ZsGenericInterfaceDef<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsDeclarationDef,
        ZsGenericInterfaceAttrs<Members, Extends, Vars> {
    zsType: ZsDeclKind.GenericInterface
    name: Name
}
export class ZsGenericInterface<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[],
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsOwnedStruct<ZsGenericInterfaceDef<Name, Members, Extends, Vars>> {
    declare [__INTERNAL__]: {
        vars: Vars
        instanceType: $MembersShape<Members>
        classShape: true
    }

    make: $MakeFunction<this> = function (this: any, ...args) {
        return _ZsInstantiation.create(this, args) as any
    }

    protected [__VALIDATES_LIKE__]() {
        return this.body.resolveValidator()
    }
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
    get vars() {
        return this.def.vars
    }

    static create<Members extends $Has_MemberShape, Vars extends ZsTypeVars>(
        vars: Vars,
        producer: GenericMemberProducer<ZsGenericInterface, Members, Vars>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create(
            ({ owner, parent }: ZsProducerContext<ZsGenericInterface>) =>
                producer.call(new MemberFactory(parent, owner), getTypeArgObject(vars))
        )

        return new ZsGenericInterfaceBuilder<Members, [], Vars>(
            {
                members: base,
                extends: [],
                vars
            },
            { owner }
        )
    }
}
