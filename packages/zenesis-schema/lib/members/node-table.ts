import { ZsMemberKind } from "./kinds.js"
import type { ZsCall } from "./call/call.js"
import type { ZsConstruct } from "./construct/construct.js"
import type { ZsConstructor } from "./constructor/constructor.js"
import type { ZsIndexer } from "./indexer/indexer.js"
import type { ZsProperty } from "./property/property.js"
import type { ZsMethod } from "./method/method.js"

export abstract class ZsMemberNodeTable {
    [ZsMemberKind.CallSignature]!: ZsCall;
    [ZsMemberKind.Constructor]!: ZsConstructor;
    [ZsMemberKind.Property]!: ZsProperty;
    [ZsMemberKind.Method]!: ZsMethod<string>;
    [ZsMemberKind.Indexer]!: ZsIndexer;
    [ZsMemberKind.ConstructSignature]!: ZsConstruct
}