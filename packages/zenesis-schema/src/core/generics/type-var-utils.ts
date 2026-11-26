import type { ZsTypeVar, ZsTypeVars } from "./type-var.js"

export function getTypeArgObject<Vars extends ZsTypeVars>(vars: Vars): TypeVarRefsByName<Vars> {
    return Object.fromEntries(vars.map(v => [v.name, v.arg])) as any
}
export function getTypeArgArray<Vars extends ZsTypeVars>(vars: Vars): TypeVarRefs<Vars> {
    return vars.map(v => v.arg) as TypeVarRefs<Vars>
}
export type TypeVarRefsByName<Vars extends ZsTypeVars> = {
    [Var in Vars[number] as Var["name"]]: Var["arg"]
}
export type TypeVarRefsByNameOrNumber<Vars extends ZsTypeVars> = {
    [Var in Vars[number] as Var["name"]]: Var["arg"]
} & {
    [I in keyof Vars]: Vars[I]["arg"]
}
export type TypeVarRefs<Vars extends ZsTypeVars> = {
    [I in keyof Vars]: Vars[I]["arg"]
}

export type $TypesToVars<Types extends any[]> = {
    [K in keyof Types]: ZsTypeVar<string, Types[K]>
}
