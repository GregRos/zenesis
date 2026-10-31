import type { ZsDeclarationDef } from "../declarations/common"
import type { ZsMemberDef } from "../members/common"

export class ZsStructural<ZDef = object> {
    constructor(readonly def: ZDef) {}
}

export class ZsMemberNode<
    ZDef extends ZsMemberDef = ZsMemberDef
> extends ZsStructural<ZDef> {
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
