import { ZsTypeKind } from "../../../core/type-kind.js"
import type { ZsOwner } from "../../core/owner.js"
import { ZsStructType, type ZsTypeSelfref } from "../../core/struct.js"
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

export interface ZsInterfaceDef<
    Body extends ZsMemberBodyLike<ZsInterfaceMember>
> {
    readonly zsType: ZsTypeKind.ZsInterface
    readonly body: Body
    readonly context: (self: ZsTypeSelfref<ZsInterface>) => unknown
}

export class ZsInterface<
    Body extends
        ZsMemberBodyLike<ZsInterfaceMember> = ZsMemberBodyLike<ZsInterfaceMember>
> extends ZsStructType<
    ZsBodyOutput<ZsBodyMember<Body>>,
    ZsBodyShape<ZsBodyMember<Body>>,
    ZsInterfaceDef<Body>
> {
    static create<
        Body extends ZsMemberBody<ZsInterfaceMember, ZsTypeSelfref<ZsInterface>>
    >(body: Body) {
        return new ZsInterface({
            zsType: ZsTypeKind.ZsInterface,
            body,
            context: (self: ZsTypeSelfref<ZsInterface>) => self
        })
    }

    static fromScope<Member extends ZsInterfaceMember>(
        declarations: (
            this: InterfaceContext<ZsTypeSelfref<ZsInterface>>
        ) => Iterable<Member>
    ) {
        return new ZsInterface({
            zsType: ZsTypeKind.ZsInterface,
            body: ZsMemberBody.create(
                (context: InterfaceContext<ZsTypeSelfref<ZsInterface>>) =>
                    declarations.call(context)
            ),
            context: (self: ZsTypeSelfref<ZsInterface>) =>
                new InterfaceContext(self)
        })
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
