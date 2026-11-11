import type { ZsStructural } from "./core/misc-node"

export {
    ZsClassBody,
    ZsClassBodyDef
} from "./declarations/classlike/class-body"
export { ZsDeclConstructor, ZsConstructorDef } from "./members/constructor"
export {
    ZsDeclConstructSignature,
    ZsNewSignatureDef
} from "./members/construct-signature"

export { ZsMonoLike, ZsMonoType } from "./core/mono-type"
export { IdProvider } from "./core/id-provider"
export { AnyTypeKind, ZsTypeKind } from "./core/type-kind"
export {
    getTypeKind,
    ZsTypeDef,
    type ZsDeclarableTypeDef,
    ZsExportableTypeDef,
    AnyZodTuple,
    ZodTupleItems,
    Ref_SchemaKind,
    getDefOf,
    getSchemaKindOf,
    SchemaOf,
    Ref_SchemaDefKind,
    ZsShapedRef,
    ZsOverloads,
    EnumLike,
    Ref_SchemaDefOf,
    ZsShape,
    getOverloadSignature
} from "./core/types"
export { ZsTypeAlias, ZsTypeAliasDef } from "./declarations/alias"
export {
    ZsClass,
    ZsClassDef,
    ZsClassItem
} from "./declarations/classlike/class"
export { ZsInterface, ZsInterfaceDef } from "./declarations/classlike/interface"
export { ZsEnum, ZsEnumDef } from "./declarations/enum"
export { ZsValue, ZsValueDef } from "./declarations/value"
export { ZsAstExpr, ZsAstExprDef } from "./expressions/ast-expr"
export { ZsFunction, ZsFunctionDef } from "./expressions/function"
export {
    ZsGenericFunction,
    ZsGenericFunctionDef
} from "./expressions/generic-function"
export { ZsIf, ZsIfDef } from "./expressions/if"
export { ZsKeyof, ZsKeyofDef } from "./expressions/keyof"
export { ZsLookup, ZsLookupDef } from "./expressions/lookup"
export { ZsMappedKeyRef, ZsMappedKeyRefDef } from "./expressions/map-arg"
export { ZsMapped, ZsMappedDef } from "./expressions/mapped"
export {
    ZsDeclCallSignatures,
    ZsCallSignaturesDef
} from "./members/call-signatures"
export { ZsGeneric, ZsGenericDef } from "./generics/generic"
export { ZsInstantiated, ZsInstantiatedDef } from "./generics/made"
export { ZsImplements, ZsImplementsDef } from "./members/implements"
export { ZsIndexer, ZsIndexerDef } from "./members/indexer"
export { ZsClassMemberDef, ZsDeclProperty } from "./members/property"
export { ZsDeclMethod, ZsMethodDef } from "./members/method"

export { ZsFile, type ZsFileContents, ZsFileDef } from "./containers/file"
export { ZsWorld, type ZsWorldDef } from "./containers/world"
export {
    ImportContext,
    type ImportResolver,
    type ZsModuleDeclaration
} from "./containers/import-context"
export { ZsForeignDef, ZsExternalImport } from "./containers/foreign-import"
export {
    ZsExternalModule,
    ZsExternalModuleDef
} from "./containers/foreign-module"
export {
    GenericModuleScopedFactory,
    ModuleScopedFactory,
    ZsModuleScope
} from "./containers/module-builder"

export { ExportsRecord, ZsModuleBody } from "./containers/module-body"
export {
    ZsImportedReferenceDef,
    ZsImportedReference
} from "./containers/zenesis-import"
export { ZsZenesisModule } from "./containers/zenesis-module"
export { ZsDeclKind } from "./core/declaration-kind"
export { ZsMemberKind } from "./core/member-kind"
export { ZsDeclarationNodeTable } from "./declarations/declaration-node-table"
export {
    ZsGenericSelfref,
    ZsGenericSelfrefDef
} from "./declarations/generic-selfref"
export { ZsSelfrefDef, ZsTypeSelfref } from "./declarations/selfref"
export * from "./errors"
export { ZsModifierState } from "./expressions/mapped"
export { ZsThis, ZsThisDef } from "./expressions/this"
export {
    ZodTypeNodeTable,
    ZsTypeNodeTable
} from "./expressions/type-node-table"
export { ForallFunctionBuilder, ZsForallDef } from "./generics/forall-builder"
export { ZsTypeArg, ZsTypeArgDef, ZsTypeArgs } from "./generics/type-arg"
export {
    ZsTypeVar,
    ZsTypeVarDef,
    ZsTypeVarVariance,
    ZsTypeVars
} from "./generics/type-var"
export { Access, ZsMemberDef } from "./members/common"
export { ZsMemberNodeTable } from "./members/member-node-table"
export * from "./utils/check/is-member"
export * from "./utils/check/is-reference"
export * from "./utils/check/is-type"
export * from "./utils/describe"
export { SchemaMap } from "./utils/schema-map"
export { SchemaSet } from "./utils/schema-set"
export * from "./utils/unions"
