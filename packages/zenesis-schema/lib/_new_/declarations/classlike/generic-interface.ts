import type { ZsOwner } from "../../core/owner.js"
import { ZsStructGeneric, type ZsGenericSelfref } from "../../core/struct.js"
import { ZsGenericTypeKind } from "../../core/type-kind.js"
import {
    typeArgsByName,
    type TypeVarRefsByName,
    type ZsTypeVars
} from "../../generics/type-vars.js"
import {
    ZsMemberBody,
    bindMemberBody,
    type ZsMemberBodyLike,
    type ZsInterfaceMember,
    type ZsBodyMember,
    type ZsBodyOutput,
    type ZsBodyShape
} from "../../members/member-body.js"
import { InterfaceContext } from "./class-builder.js"

export interface ZsGenericInterfaceDef<
    Body extends ZsMemberBodyLike<ZsInterfaceMember>,
    Vars extends ZsTypeVars
> {
    readonly zsType: ZsGenericTypeKind.ZsGenericInterface
    readonly body: Body
    readonly vars: Readonly<Vars>
    readonly context: (
        self: ZsGenericSelfref<
            ZsGenericInterface<ZsMemberBodyLike<ZsInterfaceMember>, Vars>
        >
    ) => unknown
}

export class ZsGenericInterface<
    Body extends
        ZsMemberBodyLike<ZsInterfaceMember> = ZsMemberBodyLike<ZsInterfaceMember>,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsStructGeneric<
    ZsBodyOutput<ZsBodyMember<Body>>,
    ZsBodyShape<ZsBodyMember<Body>>,
    Readonly<Vars>,
    ZsGenericInterfaceDef<Body, Vars>
> {
    get vars(): Readonly<Vars> {
        return this.def.vars
    }

    static create<
        Vars extends ZsTypeVars,
        Body extends ZsMemberBody<
            ZsInterfaceMember,
            ZsGenericSelfref<
                ZsGenericInterface<ZsMemberBodyLike<ZsInterfaceMember>, Vars>
            >
        >
    >(vars: Vars, body: Body) {
        return new ZsGenericInterface<Body, Vars>({
            zsType: ZsGenericTypeKind.ZsGenericInterface,
            body,
            vars: Object.freeze([...vars]) as Readonly<Vars>,
            context: self => self
        })
    }

    static fromScope<Vars extends ZsTypeVars, Member extends ZsInterfaceMember>(
        vars: Vars,
        declarations: (
            this: InterfaceContext<
                ZsGenericSelfref<
                    ZsGenericInterface<
                        ZsMemberBodyLike<ZsInterfaceMember>,
                        Vars
                    >
                >
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        type Self = ZsGenericSelfref<
            ZsGenericInterface<ZsMemberBodyLike<ZsInterfaceMember>, Vars>
        >
        const args = typeArgsByName(vars)
        const body = ZsMemberBody.create((context: InterfaceContext<Self>) =>
            declarations.call(context, args)
        )
        return new ZsGenericInterface<typeof body, Vars>({
            zsType: ZsGenericTypeKind.ZsGenericInterface,
            body,
            vars: Object.freeze([...vars]) as Readonly<Vars>,
            context: self => new InterfaceContext(self)
        })
    }

    _bind(self: ZsGenericSelfref<this>, owner: ZsOwner) {
        const body = bindMemberBody(
            this.def.body,
            this.def.context(self),
            owner
        )
        return {
            body,
            get shape() {
                return body.shape
            },
            get schema() {
                return body.schema
            }
        }
    }
}
