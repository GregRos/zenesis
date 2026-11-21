import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { ZsCall } from "./call-signatures.js"
import { ZsConstruct } from "./construct-signature.js"
import { ZsConstructor } from "./constructor.js"
import { ZsImplements } from "./implements.js"
import { ZsIndexer } from "./indexer.js"
import { ZsDeclProperty } from "./property.js"
import { ZsDeclMethod } from "./method.js"

export abstract class ZsMemberNodeTable {
    [ZsMemberKind.CallSignature]!: ZsCall;
    [ZsMemberKind.Constructor]!: ZsConstructor;
    [ZsMemberKind.Property]!: ZsDeclProperty;
    [ZsMemberKind.Method]!: ZsDeclMethod;
    [ZsMemberKind.Indexer]!: ZsIndexer;
    [ZsMemberKind.Implements]!: ZsImplements;
    [ZsMemberKind.ConstructSignature]!: ZsConstruct
}
