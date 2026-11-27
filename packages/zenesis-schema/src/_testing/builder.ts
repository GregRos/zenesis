import { expect } from "@jest/globals"

interface BuilderState {
    _attrs: object
    _extras: object
}

function stateOf(builder: object) {
    const { _attrs, _extras } = builder as unknown as BuilderState
    return { attrs: { ..._attrs }, extras: { ..._extras } }
}

/**
 * Applies `update` to `builder` and checks that it returns a new builder of the same class with
 * `attrs` and `extras` applied on top of the original's, and that the original is unchanged.
 */
export function expectBuilderUpdate<Builder extends object>(
    builder: Builder,
    update: (builder: Builder) => object,
    expected: { attrs?: object; extras?: object }
) {
    const before = stateOf(builder)
    const updated = update(builder)
    expect(updated).not.toBe(builder)
    expect(updated).toBeInstanceOf(builder.constructor)
    expect(stateOf(updated)).toEqual({
        attrs: { ...before.attrs, ...expected.attrs },
        extras: { ...before.extras, ...expected.extras }
    })
    expect(stateOf(builder)).toEqual(before)
}
