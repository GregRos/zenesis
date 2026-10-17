import { ZsMemberKind } from "../core/member-kind"
import { ZsDeclCallSignatures } from "./call-signatures"
import { ZsDeclConstructSignature } from "./construct-signature"
import { ZsDeclConstructor } from "./constructor"
import { ZsImplements } from "./implements"
import { ZsIndexer } from "./indexer"
import { ZsDeclProperty } from "./property"
import { ZsDeclMethod } from "./method"

export abstract class ZsMemberNodeTable {
    [ZsMemberKind.ZsCallSignatures]!: ZsDeclCallSignatures;
    [ZsMemberKind.ZsConstructor]!: ZsDeclConstructor;
    [ZsMemberKind.ZsProperty]!: ZsDeclProperty;
    [ZsMemberKind.ZsMethod]!: ZsDeclMethod;
    [ZsMemberKind.ZsIndexer]!: ZsIndexer;
    [ZsMemberKind.ZsImplements]!: ZsImplements;
    [ZsMemberKind.ZsConstructSignature]!: ZsDeclConstructSignature
}
