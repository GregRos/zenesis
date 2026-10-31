import { doddle, seq } from "doddle"
import { z, type ZodObject, type ZodType } from "zod"
import { ZsShape } from "../../core/types"
import { foreignShape } from "../../containers/foreign-import"
import { ZsImplements } from "../../members/implements"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import { isImplements } from "../../utils/check/is-member"
import { ZsClassTypeLike, ZsImplementable } from "../../utils/unions"
import { ZsClassItem } from "./class"
import type { ZsMonoLike } from "../../core/mono-type"

export interface ZsClassBodyDef<Shape extends ZsShape> {
    definition: () => {
        shape: Shape
        schema: ZsMonoLike<Shape>
        implements: ZsImplementable[]
    }
    decls: Iterable<ZsClassItem>
}

export interface Ref_ZsClassBody<Shape extends ZsShape = ZsShape> {
    readonly shape: Shape
    readonly schema: ZsMonoLike<Shape>
    declarations: Iterable<ZsClassItem>
}
export class ZsClassBody<Decl extends ZsClassItem = ZsClassItem>
    implements Ref_ZsClassBody<getFullShape<Decl>>
{
    constructor(readonly def: ZsClassBodyDef<getFullShape<Decl>>) {}

    get schema(): ZsMonoLike<getFullShape<Decl>> {
        return this.def.definition().schema
    }

    add(decl: ZsClassItem) {
        return ZsClassBody._fromDeclarations([...this.def.decls, decl])
    }

    get shape(): getFullShape<Decl> {
        return this.def.definition().shape
    }

    get implements(): ZsImplementable[] {
        return this.def.definition().implements
    }

    get declarations() {
        return this.def.decls
    }

    static create<Decl extends ZsClassItem, Self extends ZsClassTypeLike>(
        decl: (this: Self, selfRef: Self) => Iterable<Decl>,
        futureSelf: Self
    ) {
        return ZsClassBody._fromDeclarations(decl.call(futureSelf, futureSelf))
    }

    private static _fromDeclarations<Decl extends ZsClassItem>(
        declarations: Iterable<Decl>
    ) {
        const decls = seq(declarations).cache()
        return new ZsClassBody<Decl>({
            definition: doddle(() => {
                const shape: getFullShape<any> = {} as any

                for (const decl of decls.filter(
                    x =>
                        x instanceof ZsDeclProperty || x instanceof ZsDeclMethod
                )) {
                    if (decl.name in shape) {
                        throw new Error(
                            `Duplicate field name ${decl.name} in class`
                        )
                    }
                    shape[decl.name] = decl.valueType
                }
                const parents = decls
                    .filter(x => isImplements(x))
                    .map(x => x.def.implemented as ZsImplementable)
                    .toArray()
                    .pull()
                for (const p of parents) {
                    Object.assign(shape, p.shape)
                }
                const partial = {
                    shape,
                    implements: parents
                }
                if (foreignShape in shape) {
                    return {
                        ...partial,
                        schema: z.object(unpackMemberSchemas(shape)).loose()
                    }
                } else {
                    return {
                        ...partial,
                        schema: z.object(unpackMemberSchemas(shape))
                    }
                }
            }).pull,
            decls
        })
    }
}

export type getParentShape<Decls extends ZsClassItem> = {
    [Decl in Extract<
        Decls,
        ZsImplements
    > as ""]: Decl["def"]["implemented"]["shape"]
}

export type getOwnShape<Decls extends ZsClassItem> = {
    [Decl in Decls as Decl extends {
        name: infer Name extends string
    }
        ? Name
        : never]: Decl extends { __SIGNATURE__: infer Sig }
        ? Sig
        : Decl extends { __VALUE_TYPE__: infer ValueType }
          ? ValueType
          : never
}

// TODO: Implement indexer static typing
// TODO: Consider constructor static typing
export type getFullShape<Decls extends ZsClassItem> = getOwnShape<Decls> &
    (getParentShape<Decls>[""] extends never ? {} : getParentShape<Decls>[""])

export function unpackMemberSchemas<Shape extends ZsShape>(
    shape: Shape
): UnpackMemberSchemas<Shape> {
    const newShape = {} as any
    for (const [key, value] of Object.entries(shape)) {
        newShape[key] = value
    }
    return newShape
}
export type UnpackMemberSchemas<Shape extends ZsShape> = {
    [Key in keyof Shape]: Shape[Key]
}
