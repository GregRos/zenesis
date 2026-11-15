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
import type { ZsInterfaceItem } from "./interface.js"
import { ZenesisError, ZsIndexer } from "../../index.js"

export interface ZsClassBodyDef<Shape extends ZsShape> {
    definition: () => {
        shape: Shape
        schema: ZodType<z.output<ZodObject<Shape>>>
        implements: ZsImplementable[]
    }
    decls: Iterable<ZsMemberBodyItem>
}

export interface Ref_ZsClassBody<Shape extends ZsShape = ZsShape> {
    readonly shape: Shape
    readonly schema: ZodType<z.output<ZodObject<Shape>>>
    declarations: Iterable<ZsMemberBodyItem>
}
export type ZsMemberBodyItem = ZsInterfaceItem | ZsClassItem
export class ZsMemberBody<Decl extends ZsMemberBodyItem = ZsMemberBodyItem>
    implements Ref_ZsClassBody<$FullMemberBodyShape<Decl>>
{
    constructor(readonly def: ZsClassBodyDef<$FullMemberBodyShape<Decl>>) {}

    get schema(): ZodType<z.output<ZodObject<$FullMemberBodyShape<Decl>>>> {
        return this.def.definition().schema
    }

    add<BodyItems extends ZsMemberBodyItem[]>(
        ...decls: BodyItems
    ): ZsMemberBody<Decl | BodyItems[number]>
    add(...args: any): any {
        return ZsMemberBody._fromDeclarations([...this.def.decls, ...args])
    }

    get shape(): $FullMemberBodyShape<Decl> {
        return this.def.definition().shape
    }

    get implements(): ZsImplementable[] {
        return this.def.definition().implements
    }

    get declarations() {
        return this.def.decls as Iterable<Decl>
    }

    static create<Decl extends ZsMemberBodyItem>(decl: () => Iterable<Decl>) {
        return ZsMemberBody._fromDeclarations(decl())
    }

    private static _fromDeclarations<Decl extends ZsMemberBodyItem>(
        declarations: Iterable<Decl>
    ) {
        const decls = seq(declarations).cache()
        return new ZsMemberBody<Decl>({
            definition: doddle(() => {
                const shape: $FullMemberBodyShape<any> = {} as any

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
                            : decl.def.overloads[0]
                    shape[decl.name] = type
                }
                const parents = decls
                    .filter(x => isImplements(x))
                    .map(x => x.def.implemented as ZsImplementable)
                    .toArray()
                    .pull()

                const recordsFromIndexers = decls
                    .filter(x => x instanceof ZsIndexer)
                    .map(x => z.record(x.def.keyType, x.def.valueType))
                    .reduce((a, b) => a.and(b), z.unknown() as any)
                    .pull()
                for (const p of parents) {
                    Object.assign(shape, p.shape)
                }
                const partial = {
                    shape,
                    implements: parents
                }
                const baseSchema =
                    foreignShape in shape
                        ? z.looseObject(unpackMemberSchemas(shape))
                        : z.strictObject(shape)

                return {
                    ...partial,
                    schema: baseSchema.and(recordsFromIndexers)
                }
            }).pull,
            decls
        })
    }
}

export type $ParentShape<Decls extends ZsMemberBodyItem> = {
    [Decl in Extract<
        Decls,
        ZsImplements
    > as ""]: Decl["def"]["implemented"]["shape"]
}

export type $OwnShape<Decls extends ZsMemberBodyItem> =
    UnionToIntersection<ZsMemberShapeOf<Decls>> extends infer Shape
        ? { [Key in keyof Shape]: Shape[Key] }
        : never

type $OwnMemberSchemas<Decls extends ZsMemberBodyItem> = {
    [Decl in Decls as Decl extends ZsDeclProperty | ZsDeclMethod
        ? Decl["name"]
        : never]: Decl extends ZsDeclProperty
        ? Decl["def"]["innerType"]
        : Decl extends ZsDeclMethod
          ? z.ZodType<ZsMemberShapeOf<Decl>[Decl["name"]]>
          : never
}

// TODO: Implement indexer static typing
// TODO: Consider constructor static typing
export type $FullMemberBodyShape<Decls extends ZsMemberBodyItem> =
    $OwnMemberSchemas<Decls> &
        ($ParentShape<Decls>[""] extends never ? {} : $ParentShape<Decls>[""])

export function unpackMemberSchemas<Shape extends ZsShape>(
    shape: Shape
): $UnpackMemberSchemas<Shape> {
    const newShape = {} as any
    for (const [key, value] of Object.entries(shape)) {
        newShape[key] = value
    }
    return newShape
}
export type $UnpackMemberSchemas<Shape extends ZsShape> = {
    [Key in keyof Shape]: Shape[Key]
}
