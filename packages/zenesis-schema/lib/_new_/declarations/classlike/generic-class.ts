import type { ZsGeneric } from "../../../generics/generic.js"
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
    type ZsClassMember,
    type ZsBodyMember,
    type ZsBodyOutput,
    type ZsBodyShape
} from "../../members/member-body.js"
import { ClassContext } from "./class-builder.js"

type _ZsSelfRef<Vars extends ZsTypeVars> = ZsGenericSelfref<
    ZsGenericClass<Vars>
>
type _ZsMemberBody<
    Vars extends ZsTypeVars,
    Members extends ZsClassMember
> = ZsMemberBody<ZsGenericSelfref<ZsGenericClass<Vars>>, Members>
export interface ZsGenericClassDef<
    Members extends ZsClassMember,
    Vars extends ZsTypeVars
> {
    readonly zsType: ZsGenericTypeKind.ZsGenericClass
    readonly body: _ZsMemberBody<Vars, Members>
    readonly vars: Readonly<Vars>
    readonly abstract: boolean
}

export class ZsGenericClass<
    Vars extends ZsTypeVars = ZsTypeVars,
    Members extends ZsClassMember = ZsClassMember
> extends ZsStructGeneric<
    ZsBodyOutput<ZsBodyMember<Body>>,
    ZsBodyShape<ZsBodyMember<Body>>,
    Readonly<Vars>,
    ZsGenericClassDef<Body, Vars>
> {
    get vars(): Readonly<Vars> {
        return this.def.vars
    }

    static create<Vars extends ZsTypeVars, Body extends ZsClassMember>(
        body: ZsMemberBody<ZsGenericSelfref<ZsGenericClass<Vars>>, Body>
    ) {
        return new ZsGenericClass({
            zsType: ZsGenericTypeKind.ZsGenericClass,
            body,
            vars: Object.freeze([...vars]) as Readonly<Vars>,
            abstract: false,
            context: self => self
        })
    }

    static fromScope<Vars extends ZsTypeVars, Member extends ZsClassMember>(
        vars: Vars,
        declarations: (
            this: ClassContext<
                ZsGenericSelfref<
                    ZsGenericClass<ZsMemberBodyLike<ZsClassMember>, Vars>
                >
            >,
            args: TypeVarRefsByName<Vars>
        ) => Iterable<Member>
    ) {
        type Self = ZsGenericSelfref<
            ZsGenericClass<ZsMemberBodyLike<ZsClassMember>, Vars>
        >
        const args = typeArgsByName(vars)
        const body = ZsMemberBody.create((context: ClassContext<Self>) =>
            declarations.call(context, args)
        )
        return new ZsGenericClass<typeof body, Vars>({
            zsType: ZsGenericTypeKind.ZsGenericClass,
            body,
            vars: Object.freeze([...vars]) as Readonly<Vars>,
            abstract: false,
            context: self => new ClassContext(self)
        })
    }

    abstract(yes = true) {
        return new ZsGenericClass<Body, Vars>({ ...this.def, abstract: yes })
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
