import { REGISTER, ZsFunction, ZsGenericFunction, ZsMethod, ZsTypeVar } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../../test/d-helpers.js"

declare.it(
    "infers completed schemas after every function builder step",
    expect => {
        const empty = ZsFunction.create()
        const emptySchema = empty.returns(z.unknown())
        expect(zs_type_of(emptySchema)).to_equal(type<() => unknown>)

        const withArgs = empty.args(z.string(), z.number().optional())
        const argsSchema = withArgs.returns(z.unknown())
        expect(zs_type_of(argsSchema)).to_equal(
            type<(text: string, count?: number | undefined) => unknown>
        )

        declare.it(
            "decodes function return transformations using their output type",
            expect => {
                const created = ZsFunction.create(z.string())
                const returningText = created.returns(z.string())
                expect(zs_type_of(returningText)).to_equal(
                    type<(text: string) => string>
                )

                const transformed = z.string().transform(value => value.length)
                const returningLength = returningText.returns(transformed)
                expect(zs_type_of(returningLength)).to_equal(
                    type<(text: string) => number>
                )
            }
        )

        const withRest = withArgs.rest(z.boolean())
        const restSchema = withRest.returns(z.unknown())
        expect(zs_type_of(restSchema)).to_equal(
            type<
                (
                    text: string,
                    count?: number | undefined,
                    ...flags: boolean[]
                ) => unknown
            >
        )

        const withReturn = withRest.returns(z.literal("done"))
        expect(zs_type_of(withReturn)).to_equal(
            type<
                (
                    text: string,
                    count?: number | undefined,
                    ...flags: boolean[]
                ) => "done"
            >
        )

        const replacedArgs = withReturn.args(z.number())
        expect(zs_type_of(replacedArgs)).to_equal(
            type<(count: number, ...flags: boolean[]) => "done">
        )

        const replacedRest = replacedArgs.rest(z.string())
        expect(zs_type_of(replacedRest)).to_equal(
            type<(count: number, ...labels: string[]) => "done">
        )

        const replacedReturn = replacedRest.returns(z.number())
        expect(zs_type_of(replacedReturn)).to_equal(
            type<(count: number, ...labels: string[]) => number>
        )

        expect(zs_type_of(withReturn)).to_equal(
            type<
                (
                    text: string,
                    count?: number | undefined,
                    ...flags: boolean[]
                ) => "done"
            >
        )
    }
)

declare.it("infers functions with arguments supplied at creation", expect => {
    const created = ZsFunction.create(z.string(), z.boolean())
    const initialSchema = created.returns(z.unknown())
    expect(zs_type_of(initialSchema)).to_equal(
        type<(text: string, flag: boolean) => unknown>
    )

    const completed = created.returns(z.number())
    expect(zs_type_of(completed)).to_equal(
        type<(text: string, flag: boolean) => number>
    )

    const noArgs = completed.args()
    expect(zs_type_of(noArgs)).to_equal(type<() => number>)
})

declare.it(
    "preserves decoded generic function and overload signatures",
    expect => {
        const created = ZsFunction.create(z.string())
        const initialSchema = created.returns(z.unknown())
        expect(zs_type_of(initialSchema)).to_equal(
            type<(text: string) => unknown>
        )

        const completed = created.returns(z.number())
        expect(zs_type_of(completed)).to_equal(type<(text: string) => number>)

        const variable = ZsTypeVar.create("T")
        const generic = ZsGenericFunction.create([variable], completed)
        expect(zs_type_of(generic)).to_equal(type<(text: string) => number>)

        const owner = { [REGISTER]: () => "0" }
        const single = ZsMethod.create([completed], owner).Declare("run")
        expect(zs_member_shape_of(single)).to_equal(
            type<{ run: (text: string) => number }>
        )

        const otherCreated = ZsFunction.create(z.number())
        const otherInitialSchema = otherCreated.returns(z.unknown())
        expect(zs_type_of(otherInitialSchema)).to_equal(
            type<(count: number) => unknown>
        )

        const otherCompleted = otherCreated.returns(z.string())
        expect(zs_type_of(otherCompleted)).to_equal(
            type<(count: number) => string>
        )

        const multiple = ZsMethod.create([completed, otherCompleted], owner).Declare("run")
        expect(zs_member_shape_of(multiple)).to_equal(
            type<{
                run: ((text: string) => number) & ((count: number) => string)
            }>
        )
    }
)
