import { ZsTypeKind } from "../../../core/type-kind.js"
import type { ZsOwner } from "../../core/owner.js"
import {
    ZsStructType,
    type ZsDeclaredSelf,
    type ZsTypeSelfref
} from "../../core/struct.js"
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

export interface ZsClassDef<Body extends ZsMemberBodyLike<ZsClassMember>> {
    readonly zsType: ZsTypeKind.ZsClass
    readonly body: Body
    readonly abstract: boolean
    readonly context: (self: ZsDeclaredSelf) => unknown
}
class A {
    a: never
}

export class ZsClass<
    Body extends
        ZsMemberBodyLike<ZsClassMember> = ZsMemberBodyLike<ZsClassMember>
> extends ZsStructType<
    ZsBodyOutput<ZsBodyMember<Body>>,
    ZsBodyShape<ZsBodyMember<Body>>,
    ZsClassDef<Body>
> {
    static create<Body extends ZsMemberBodyLike<ZsClassMember>>(body: Body) {
        return new ZsClass({
            zsType: ZsTypeKind.ZsClass,
            body,
            abstract: false,
            context: (self: ZsDeclaredSelf) => self
        })
    }

    static fromScope<
        Member extends ZsClassMember,
        Self extends ZsDeclaredSelf = ZsTypeSelfref<ZsClass>
    >(declarations: (this: ClassContext<Self>) => Iterable<Member>) {
        return new ZsClass({
            zsType: ZsTypeKind.ZsClass,
            body: ZsMemberBody.create((context: ClassContext<Self>) =>
                declarations.call(context)
            ),
            abstract: false,
            context: (self: ZsDeclaredSelf) => new ClassContext(self)
        })
    }

    abstract(yes = true) {
        return new ZsClass({ ...this.def, abstract: yes }, this.owner)
    }

    _bind(self: ZsDeclaredSelf, owner: ZsOwner) {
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
