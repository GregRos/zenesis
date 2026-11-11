import { doddle, seq } from "doddle"
import { z, type ZodObject, type ZodType } from "zod"
import { ZsShape } from "../../core/types.js"
import { foreignShape } from "../../containers/foreign-import.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsDeclProperty } from "../../members/property.js"
import { ZsDeclMethod } from "../../members/method.js"
import { isImplements } from "../../utils/check/is-member.js"
import { ZsClassTypeLike, ZsImplementable } from "../../utils/unions.js"
import { ZsClassItem } from "./class.js"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import { ZsMemberKind } from "../../core/member-kind.js"
import type { ZsMemberShapeOf } from "../../members/common.js"
import type { UnionToIntersection } from "../../utils/type-manipulation.js"

export interface ZsClassBodyDef<Shape extends ZsShape> {
    definition: () => {
        shape: Shape
        schema: ZodType<z.output<ZodObject<Shape>>>
        implements: ZsImplementable[]
    }
    decls: Iterable<ZsClassItem>
}

export interface Ref_ZsClassBody<Shape extends ZsShape = ZsShape> {
    readonly shape: Shape
    readonly schema: ZodType<z.output<ZodObject<Shape>>>
    declarations: Iterable<ZsClassItem>
}
export class ZsClassBody<Decl extends ZsClassItem = ZsClassItem>
    implements Ref_ZsClassBody<getFullShape<Decl>>
{
    constructor(readonly def: ZsClassBodyDef<getFullShape<Decl>>) {}

    get schema(): ZodType<z.output<ZodObject<getFullShape<Decl>>>> {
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

    static create<Decl extends ZsClassItem>(decl: () => Iterable<Decl>) {
        return ZsClassBody._fromDeclarations(decl())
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
                    const type =
                        decl instanceof ZsDeclProperty
                            ? decl.def.innerType
                            : decl.def.optional
                              ? decl.def.overloads[0].optional()
                              : decl.def.overloads[0]
                    shape[decl.name] = type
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
                        schema: z
                            .object(unpackMemberSchemas(shape))
                            .loose() as any
                    }
                } else {
                    return {
                        ...partial,
                        schema: z.object(unpackMemberSchemas(shape)) as any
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

export type getOwnShape<Decls extends ZsClassItem> =
    UnionToIntersection<ZsMemberShapeOf<Decls>> extends infer Shape
        ? { [Key in keyof Shape]: Shape[Key] }
        : never

type getOwnMemberSchemas<Decls extends ZsClassItem> = {
    [Decl in Decls as Decl extends ZsDeclProperty | ZsDeclMethod
        ? Decl["name"]
        : never]: Decl extends ZsDeclProperty
        ? Decl["def"]["innerType"]
        : Decl extends ZsDeclMethod
          ? Decl["def"]["optional"] extends true
              ? z.ZodOptional<z.ZodType<ZsMemberShapeOf<Decl>[Decl["name"]]>>
              : z.ZodType<ZsMemberShapeOf<Decl>[Decl["name"]]>
          : never
}

// TODO: Implement indexer static typing
// TODO: Consider constructor static typing
export type getFullShape<Decls extends ZsClassItem> =
    getOwnMemberSchemas<Decls> &
        (getParentShape<Decls>[""] extends never
            ? {}
            : getParentShape<Decls>[""])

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
