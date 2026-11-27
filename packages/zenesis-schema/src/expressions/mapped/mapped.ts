import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { output, z } from "zod"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsMappedKeyRef } from "./map-arg.js"
import type { $InferZodRecordOutput } from "zod/v4/core"

export interface ZsMappedDef<
    In extends $ZsMonoLike,
    As extends $ZsMonoLike<PropertyKey>,
    Mapping extends $ZsMonoLike
> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsMapped
    var: ZsMappedKeyRef<In>
    keyType: As
    value: Mapping
    modifiers: ZsMappedTypeModifiers
}

export class ZsMapped<
        ZIn extends $ZsMonoLike<PropertyKey> = $ZsMonoLike<PropertyKey>,
        ZAs extends $ZsMonoLike<PropertyKey> = $ZsMonoLike<PropertyKey>,
        ZMapping extends $ZsMonoLike = $ZsMonoLike
    >
    extends ZsMonoType<$InferZodRecordOutput<ZAs, ZMapping>, ZsMappedDef<ZIn, ZAs, ZMapping>>
    implements ZsMappedBuilderValue<ZIn, ZAs>
{
    as<As extends $ZsMonoLike<PropertyKey>>(mapping: (var_: ZsMappedKeyRef<ZIn>) => As) {
        const result = mapping(this.def.var)
        return new ZsMapped<ZIn, As, ZMapping>({
            ...this.def,
            keyType: result
        })
    }

    to<Mapping extends $ZsMonoLike>(mapping: (var_: ZsMappedKeyRef<ZIn>) => Mapping) {
        const mappingResult = mapping(this.def.var)
        return new ZsMapped<ZIn, ZAs, Mapping>({
            ...this.def,
            value: mappingResult
        })
    }

    modify<M extends keyof ZsMappedTypeModifiers>(modifier: M, state: ZsMappedTypeModifiers[M]) {
        return new ZsMapped<ZIn, ZAs, ZMapping>({
            ...this.def,
            modifiers: {
                ...this.def.modifiers,
                [modifier]: state
            }
        })
    }

    static create(name: string) {
        return {
            in<In extends $ZsMonoLike<PropertyKey>>(
                in_: In
            ): output<In> extends PropertyKey
                ? ZsMappedBuilderValue<In, In>
                : ZsMappedBuilderRequireAs<In> {
                const var_ = ZsMappedKeyRef.create(name, in_)
                return new ZsMapped<In, In, In>({
                    zsType: ZsTypeKind.ZsMapped,
                    var: var_,
                    keyType: var_ as any,
                    value: z.never() as any,
                    modifiers: {
                        readonly: null,
                        optional: null
                    }
                }) as any
            }
        }
    }

    protected [__VALIDATES_LIKE__]() {
        return z.record(this.def.keyType, this.def.value)
    }
}

export interface ZsMappedBuilderValue<
    In extends $ZsMonoLike<PropertyKey>,
    As extends $ZsMonoLike<PropertyKey>
> extends ZsMappedBuilderRequireAs<In> {
    to<Mapping extends $ZsMonoLike>(
        mapping: (var_: ZsMappedKeyRef<In>) => Mapping
    ): ZsMapped<In, As, Mapping>
}

export interface ZsMappedBuilderRequireAs<In extends $ZsMonoLike<PropertyKey>> {
    as<As extends $ZsMonoLike<PropertyKey>>(
        mapping: (var_: ZsMappedKeyRef<In>) => As
    ): ZsMappedBuilderValue<In, As>
}

export interface ZsMappedTypeModifiers {
    readonly: ZsModifierState
    optional: ZsModifierState
}

export type ZsModifierState = "+" | "-" | "normal" | null
