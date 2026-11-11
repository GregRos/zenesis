import { ZsMemberKind } from "../core/member-kind.js"
import { ZsDeclCallSignatures } from "./call-signatures.js"
import { ZsDeclConstructSignature } from "./construct-signature.js"
import { ZsDeclConstructor } from "./constructor.js"
import { ZsImplements } from "./implements.js"
import { ZsIndexer } from "./indexer.js"
import { ZsDeclProperty } from "./property.js"
import { ZsDeclMethod } from "./method.js"

export abstract class ZsMemberNodeTable {
    [ZsMemberKind.CallSignature]!: ZsDeclCallSignatures;
    [ZsMemberKind.Constructor]!: ZsDeclConstructor;
    [ZsMemberKind.Property]!: ZsDeclProperty;
    [ZsMemberKind.Method]!: ZsDeclMethod;
    [ZsMemberKind.Indexer]!: ZsIndexer;
    [ZsMemberKind.Implements]!: ZsImplements;
    [ZsMemberKind.ConstructSignature]!: ZsDeclConstructSignature
}
