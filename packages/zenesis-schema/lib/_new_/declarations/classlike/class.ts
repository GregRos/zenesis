import { ZsTypeKind } from "../../../core/type-kind.js"
import { createSelfref } from "../../../declarations/selfref.js"
import type { ZsOwner } from "../../core/owner.js"
import {
    ZsDeclareType,
    ZsStructType,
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
    readonly context: (self: ZsTypeSelfref<ZsClass>) => unknown
}
class A {
    a: never
}
function get
export class ZsClass<
    Body extends
        ZsMemberBodyLike<ZsClassMember> = ZsMemberBodyLike<ZsClassMember>
> extends ZsStructType<
    ZsBodyOutput<ZsBodyMember<Body>>,
    ZsBodyShape<ZsBodyMember<Body>>,
    ZsClassDef<Body>
> {
    static create<
        Body extends ZsMemberBody<ZsClassMember, ZsTypeSelfref<ZsClass>>
    >(body: Body) {
        return new ZsClass({
            zsType: ZsTypeKind.ZsClass,
            body,
            abstract: false,
            context: (self: ZsTypeSelfref<ZsClass>) => self
        })
    }

    Declare<Name extends string>(name: Name, owner?: ZsOwner) {
        const selfref = createSelfref({
            name: name,
            deref: () => declaration
        })
        const declaration = new ZsDeclareType<Name, this>({
            zsType: "declaration",
            inner: this,
            name
        })

        declaration.def.owner._register(declaration)
        return declaration
    }
    static fromScope<Member extends ZsClassMember>(
        declarations: (
            this: ClassContext<ZsTypeSelfref<ZsClass>>
        ) => Iterable<Member>
    ) {
        return new ZsClass({
            zsType: ZsTypeKind.ZsClass,
            body: ZsMemberBody.create(
                (context: ClassContext<ZsTypeSelfref<ZsClass>>) =>
                    declarations.call(context)
            ),
            abstract: false,
            context: (self: ZsTypeSelfref<ZsClass>) => new ClassContext(self)
        })
    }

    abstract(yes = true) {
        return new ZsClass({ ...this.def, abstract: yes })
    }

    _bind(self: ZsTypeSelfref<this>, owner: ZsOwner) {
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
