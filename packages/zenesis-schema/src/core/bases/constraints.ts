import type { ZodType, z } from "zod"
import type { __INTERNAL__ } from "../../symbols.js"
import type { ZsTypeVars } from "../generics/type-var.js"
import type { ZsDeclKind } from "../../declarations/kinds.js"
import type { $MakeFunction } from "../../expressions/generic/instantiation.js"
import type { ZsModuleKind } from "../../modules/kinds.js"
import type { ZsTypeKind } from "../type-kind.js"
import type { ZsOwner } from "../owners/owner.js"

export type $ZsMonoLike<Type = any> = ZodType<Type, Type>

export type $ZodTypeWithShape<T extends ZodType["def"]["type"]> = {
    def: {
        type: T
    }
}
export type $ZsNodeWithKind<T extends ZsDeclKind | ZsModuleKind | ZsTypeKind> = {
    def: {
        zsType: T
    }
}
export type $Has_Id = {
    readonly id: string
}
export type $Has_DeclarationShape = $Has_Id & {
    readonly def: {
        readonly zsType: ZsDeclKind
        readonly name: string
        readonly id: string
        readonly owner: ZsOwner
        exported?: boolean
    }
}

export type $DeclName<Decl extends $Has_DeclarationShape> = Decl["def"]["name"]

export type $DeclsShape<Decls extends $Has_DeclarationShape> = {
    [Decl in Decls as $DeclName<Decl>]: Decl
}

export type $ZsFunctionLike = $ZsMonoLike &
    (
        | $ZodTypeWithShape<"function">
        | $ZsNodeWithKind<ZsTypeKind.ZsFunction | ZsTypeKind.ZsGenericFunction>
    )

export type $ZodTuple = z.ZodTuple<any, $ZsMonoLike | null>

export type $ZodTupleItems = [$ZsMonoLike, ...$ZsMonoLike[]]

export type $SchemaSubtypeOf<Sub extends $ZsMonoLike> = z.ZodType<any, z.output<Sub>>

export type $ZodOfType<T> = T extends {
    _zod: {
        output: infer U
    }
}
    ? U
    : never

export type $With_Internal<Type> = {
    [__INTERNAL__]: Type
}

export type $Has_ClassShape<Type = any> = $With_Internal<{
    classShape: Type
}>

export type $Get_ClassShape<T> = T extends $Has_ClassShape<infer Shape> ? Shape : never

export type $Has_MemberShape<Shape = object> = $With_Internal<{
    memberShape: Shape
}>

export type $Get_MemberShape<T> = T extends $Has_MemberShape<infer Shape> ? Shape : never

export type $Has_GenericSignature<
    Vars extends ZsTypeVars = ZsTypeVars,
    InstanceType = any
> = $With_Internal<{
    vars: Vars
    instanceType: InstanceType
}>

export type $Get_GenericSignature<T> = T extends $Has_GenericSignature
    ? T[typeof __INTERNAL__]
    : never

export interface $With_MakeFunction extends $Has_GenericSignature {
    readonly make: $MakeFunction<this>
}
