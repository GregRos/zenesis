import type { ZsDeclarationDef } from "../declarations/common.js"
import type { ZsMemberDef } from "../members/common.js"

export abstract class ZsStructural<ZDef = object> {
    constructor(readonly def: ZDef) {}
}

export abstract class ZsMemberNode<
    MemberShape = any,
    ZDef extends ZsMemberDef = ZsMemberDef
> extends ZsStructural<ZDef> {
    declare __MEMBER_SHAPE__: MemberShape
    constructor(def: ZDef) {
        super(def)
    }
}

export class ZsDeclaration<
    ZDef extends ZsDeclarationDef = ZsDeclarationDef
> extends ZsStructural<ZDef> {
    constructor(def: ZDef) {
        super(def)
    }
}
