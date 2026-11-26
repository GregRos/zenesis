import type { ZsTypeVar, ZsTypeVars } from "./type-var.js"

export function getTypeArgObject<Vars extends ZsTypeVars>(vars: Vars): $TypeVarRefsByName<Vars> {
    return Object.fromEntries(vars.map(v => [v.name, v.arg])) as any
}

export type $TypeVarRefsByName<Vars extends ZsTypeVars> = {
    [Var in Vars[number] as Var["name"]]: Var["arg"]
}

export type $TypesToVars<Types extends any[]> = {
    [K in keyof Types]: ZsTypeVar<string, Types[K]>
}
