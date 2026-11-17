export type ZsMemberKind_Class =
    | "method"
    | "property"
    | "implements"
    | "constructor"
    | "indexer"

export type ZsMemberKind = ZsMemberKind_Class | "call" | "construct"

export type ZsMemberKind_Interface = Exclude<ZsMemberKind, "constructor">

export type ZsDeclaredTypeKind = "class" | "interface" | "enum" | "alias"

export type ZsDeclarationKind = "declaration"

export type ZsStructKind = ZsDeclaredTypeKind | ZsMemberKind

export interface ZsDef {
    zsType: string
}

export type $NodeDefOf<Def extends ZsDef> = {
    def: Def
}

export type $ZsNodeOf<T extends string = string> = $NodeDefOf<{
    zsType: T
}>

export type $ZsMemberNodeOf<
    T extends ZsMemberKind = ZsMemberKind,
    Shape = any
> = $NodeDefOf<{
    zsType: T
    __MEMBER_SHAPE__: Shape
}>

export type $ZsDeclaredMemberOf<
    T extends ZsMemberKind = ZsMemberKind,
    Shape = any
> = $NodeDefOf<{
    zsType: ZsDeclarationKind
    inner: $NodeDefOf<{
        zsType: T
        __MEMBER_SHAPE__: Shape
    }>
}>
