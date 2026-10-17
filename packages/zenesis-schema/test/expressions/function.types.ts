import {
    ZsFunction,
    ZsGenericFunction,
    ZsDeclCallSignatures,
    ZsDeclMethod,
    ZsTypeVar
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

declare.it(
    "infers completed schemas after every function builder step",
    expect => {
        const empty = ZsFunction.create()
        const emptySchema = empty.returns(z.unknown())
        expect(type<z.infer<typeof emptySchema>>).to_equal(type<() => unknown>)

        const withArgs = empty.args(z.string(), z.number().optional())
        const argsSchema = withArgs.returns(z.unknown())
        expect(type<z.infer<typeof argsSchema>>).to_equal(
            type<(text: string, count?: number | undefined) => unknown>
        )

        declare.it(
            "decodes function return transformations using their output type",
            expect => {
                const created = ZsFunction.create(z.string())
                const returningText = created.returns(z.string())
                expect(type<z.infer<typeof returningText>>).to_equal(
                    type<(text: string) => string>
                )

                const transformed = z.string().transform(value => value.length)
                const returningLength = returningText.returns(transformed)
                expect(type<z.infer<typeof returningLength>>).to_equal(
                    type<(text: string) => number>
                )
            }
        )

        const withRest = withArgs.rest(z.boolean())
        const restSchema = withRest.returns(z.unknown())
        expect(type<z.infer<typeof restSchema>>).to_equal(
            type<
                (
                    text: string,
                    count?: number | undefined,
                    ...flags: boolean[]
                ) => unknown
            >
        )

        const withReturn = withRest.returns(z.literal("done"))
        expect(type<z.infer<typeof withReturn>>).to_equal(
            type<
                (
                    text: string,
                    count?: number | undefined,
                    ...flags: boolean[]
                ) => "done"
            >
        )

        const replacedArgs = withReturn.args(z.number())
        expect(type<z.infer<typeof replacedArgs>>).to_equal(
            type<(count: number, ...flags: boolean[]) => "done">
        )

        const replacedRest = replacedArgs.rest(z.string())
        expect(type<z.infer<typeof replacedRest>>).to_equal(
            type<(count: number, ...labels: string[]) => "done">
        )

        const replacedReturn = replacedRest.returns(z.number())
        expect(type<z.infer<typeof replacedReturn>>).to_equal(
            type<(count: number, ...labels: string[]) => number>
        )

        expect(type<z.infer<typeof withReturn>>).to_equal(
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
    expect(type<z.infer<typeof initialSchema>>).to_equal(
        type<(text: string, flag: boolean) => unknown>
    )

    const completed = created.returns(z.number())
    expect(type<z.infer<typeof completed>>).to_equal(
        type<(text: string, flag: boolean) => number>
    )

    const noArgs = completed.args()
    expect(type<z.infer<typeof noArgs>>).to_equal(type<() => number>)
})

declare.it(
    "preserves decoded generic function and overload signatures",
    expect => {
        const created = ZsFunction.create(z.string())
        const initialSchema = created.returns(z.unknown())
        expect(type<z.infer<typeof initialSchema>>).to_equal(
            type<(text: string) => unknown>
        )

        const completed = created.returns(z.number())
        expect(type<z.infer<typeof completed>>).to_equal(
            type<(text: string) => number>
        )

        const variable = ZsTypeVar.create("T")
        const generic = ZsGenericFunction.create([variable], completed)
        expect(type<z.infer<typeof generic>>).to_equal(
            type<(text: string) => number>
        )

        const single = ZsDeclMethod.create(
            "run",
            ZsDeclCallSignatures.create(() => [completed])
        ).valueType
        expect(type<z.infer<typeof single>>).to_equal(
            type<(text: string) => number>
        )

        const otherCreated = ZsFunction.create(z.number())
        const otherInitialSchema = otherCreated.returns(z.unknown())
        expect(type<z.infer<typeof otherInitialSchema>>).to_equal(
            type<(count: number) => unknown>
        )

        const otherCompleted = otherCreated.returns(z.string())
        expect(type<z.infer<typeof otherCompleted>>).to_equal(
            type<(count: number) => string>
        )

        const multiple = ZsDeclMethod.create(
            "run",
            ZsDeclCallSignatures.create(() => [completed, otherCompleted])
        ).valueType
        expect(type<z.infer<typeof multiple>>).to_equal(
            type<((text: string) => number) & ((count: number) => string)>
        )
    }
)
