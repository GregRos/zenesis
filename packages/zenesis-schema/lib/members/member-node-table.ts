import { ZsMemberKind } from "../core/member-kind"
import { ZsDeclCallSignatures } from "./call-signatures"
import { ZsDeclConstructSignature } from "./construct-signature"
import { ZsDeclConstructor } from "./constructor"
import { ZsImplements } from "./implements"
import { ZsIndexer } from "./indexer"
import { ZsDeclProperty } from "./property"
import { ZsDeclMethod } from "./method"

export abstract class ZsMemberNodeTable {
    [ZsMemberKind.CallSignature]!: ZsDeclCallSignatures;
    [ZsMemberKind.Constructor]!: ZsDeclConstructor;
    [ZsMemberKind.Property]!: ZsDeclProperty;
    [ZsMemberKind.Method]!: ZsDeclMethod;
    [ZsMemberKind.Indexer]!: ZsIndexer;
    [ZsMemberKind.Implements]!: ZsImplements;
    [ZsMemberKind.ConstructSignature]!: ZsDeclConstructSignature
}
