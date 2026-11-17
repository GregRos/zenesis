import { z } from "zod"
import { zenesisError } from "../../errors.js"
import { getTypeArgObject } from "../../generics/ref-objects.js"
import { ZsTypeVar } from "../../generics/type-var.js"

export { ZsTypeVar } from "../../generics/type-var.js"
export type ZsTypeVars = readonly [ZsTypeVar, ...ZsTypeVar[]]
export type TypeVarRefsByName<Vars extends ZsTypeVars> = {
    [Var in Vars[number] as Var["name"]]: Var["arg"]
}
export type ZsVarsByName<Names extends readonly [string, ...string[]]> = {
    readonly [Index in keyof Names]: ZsTypeVar<Names[Index], z.ZodUnknown, null>
}
export type ZsReplacedVars<
    Vars extends ZsTypeVars,
    Name extends string,
    NewVar extends ZsTypeVar<Name>
> = {
    readonly [Index in keyof Vars]: Vars[Index]["name"] extends Name
        ? NewVar
        : Vars[Index]
}

export function createTypeVars<Names extends readonly [string, ...string[]]>(
    names: Names
): ZsVarsByName<Names> {
    if (new Set(names).size !== names.length) {
        return zenesisError({
            code: "generic/duplicate-variable",
            message: "Generic variable names must be distinct."
        })
    }
    return Object.freeze(
        names.map(name => ZsTypeVar.create(name))
    ) as ZsVarsByName<Names>
}

export function typeArgsByName<Vars extends ZsTypeVars>(
    vars: Vars
): TypeVarRefsByName<Vars> {
    return getTypeArgObject([...vars] as [...Vars])
}

export function replaceTypeVar<
    Vars extends ZsTypeVars,
    Name extends Vars[number]["name"],
    NewVar extends ZsTypeVar<Name>
>(
    vars: Vars,
    name: Name,
    declarator: (
        variable: Extract<Vars[number], { name: Name }>,
        others: TypeVarRefsByName<Vars>
    ) => NewVar
): ZsReplacedVars<Vars, Name, NewVar> {
    if (!vars.some(variable => variable.name === name)) {
        return zenesisError({
            code: "generic/missing-variable",
            message: `No generic variable named ${name}.`
        })
    }
    const args = typeArgsByName(vars)
    return Object.freeze(
        vars.map(variable => {
            if (variable.name !== name) {
                return variable
            }
            const replacement = declarator(
                variable as Extract<Vars[number], { name: Name }>,
                args
            )
            if (replacement.name !== name) {
                return zenesisError({
                    code: "generic/variable-name",
                    message: `The replacement for ${name} must retain its name.`
                })
            }
            return replacement
        })
    ) as ZsReplacedVars<Vars, Name, NewVar>
}
