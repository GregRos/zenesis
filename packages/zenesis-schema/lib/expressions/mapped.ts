import {
    ZodKindedAny,
    ZodKindedAny as ZodTypeAny,
    ZsTypeDef
} from "../core/types"
import { output, z } from "zod"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"
import { ZsMappedKeyRef } from "./map-arg"

export interface ZsMappedDef<
    In extends ZodTypeAny,
    As extends ZsMonoLike<PropertyKey>,
    Mapping extends ZodTypeAny
> extends ZsTypeDef {
    type: ZsTypeKind.ZsMapped
    var: ZsMappedKeyRef<In>
    keyType: As
    value: Mapping
    modifiers: ZsMappedTypeModifiers
}

export class ZsMapped<
        ZIn extends ZodTypeAny = ZodKindedAny,
        ZAs extends ZsMonoLike<PropertyKey> = ZodKindedAny,
        ZMapping extends ZodTypeAny = ZodKindedAny
    >
    extends ZsMonoType<
        Record<output<ZAs>, output<ZMapping>>,
        ZsMappedDef<ZIn, ZAs, ZMapping>
    >
    implements ZsMappedBuilderValue<ZIn, ZAs>
{
    as<As extends ZsMonoLike<PropertyKey>>(
        mapping: (var_: ZsMappedKeyRef<ZIn>) => As
    ) {
        const result = mapping(this.def.var)
        return new ZsMapped<ZIn, As, ZMapping>({
            ...this.def,
            keyType: result
        })
    }

    to<Mapping extends ZodTypeAny>(
        mapping: (var_: ZsMappedKeyRef<ZIn>) => Mapping
    ) {
        const mappingResult = mapping(this.def.var)
        return new ZsMapped<ZIn, ZAs, Mapping>({
            ...this.def,
            value: mappingResult
        })
    }

    modify<M extends keyof ZsMappedTypeModifiers>(
        modifier: keyof ZsMappedTypeModifiers,
        state: ZsMappedTypeModifiers[M]
    ) {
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
            in<In extends ZodTypeAny>(
                in_: In
            ): output<In> extends PropertyKey
                ? ZsMappedBuilderValue<In, In & ZsMonoLike<PropertyKey>>
                : ZsMappedBuilderRequireAs<In> {
                const var_ = ZsMappedKeyRef.create(name, in_)
                return new ZsMapped<In, In & ZsMonoLike<PropertyKey>, In>({
                    type: ZsTypeKind.ZsMapped,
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

    readonly actsLike = z.record(this.def.keyType, this.def.value)
}

export interface ZsMappedBuilderValue<
    In extends ZodTypeAny,
    As extends ZsMonoLike<PropertyKey>
> extends ZsMappedBuilderRequireAs<In> {
    to<Mapping extends ZodTypeAny>(
        mapping: (var_: ZsMappedKeyRef<In>) => Mapping
    ): ZsMapped<In, As, Mapping>
}

export interface ZsMappedBuilderRequireAs<In extends ZodTypeAny> {
    as<As extends ZsMonoLike<PropertyKey>>(
        mapping: (var_: ZsMappedKeyRef<In>) => As
    ): ZsMappedBuilderValue<In, As>
}
export interface ZsMappedTypeModifiers {
    readonly: ZsModifierState
    optional: ZsModifierState
}
export type ZsModifierState = "+" | "-" | "normal" | null
