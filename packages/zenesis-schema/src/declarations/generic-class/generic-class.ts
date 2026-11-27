import type { $Has_MemberShape, $Has_ClassShape } from "../../core/bases/constraints.js"
import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import type { ZsTypeVar, ZsTypeVars } from "../../core/generics/type-var.js"
import { getTypeArgObject, type $TypeVarRefsByName } from "../../core/generics/type-arg.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import { MemberFactory } from "../body/member-factory.js"
import { ZsMemberProvider } from "../body/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import type { $MembersShape, ZsDeclarationDef } from "../shared.js"
import type { ZsGenericClassAttrs } from "./builder.js"
import { ZsGenericClassBuilder } from "./builder.js"
import { _ZsInstantiation, type $MakeFunction } from "../../expressions/generic/instantiation.js"

export interface ZsGenericClassDef<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsDeclarationDef,
        ZsGenericClassAttrs<Members, Abstract, Parent, Vars> {
    zsType: ZsDeclKind.GenericClass
    name: Name
}

export type GenericMemberProducer<
    Self,
    Members extends $Has_MemberShape,
    Vars extends ZsTypeVars
> = (this: MemberFactory<Self>, vars: $TypeVarRefsByName<Vars>) => Iterable<Members>

export class ZsGenericClass<
    Name extends string = string,
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsOwnedStruct<ZsGenericClassDef<Name, Members, Abstract, Parent, Vars>> {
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
        producer: GenericMemberProducer<ZsGenericClass, Members, Vars>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create(
            ({ owner, parent }: ZsProducerContext<ZsGenericClass>) =>
                producer.call(new MemberFactory(parent, owner), getTypeArgObject(vars))
        )

        return new ZsGenericClassBuilder<Members, false, null, Vars>(
            {
                members: base,
                abstract: false,
                parent: null,
                vars
            },
            { owner }
        )
    }
}
