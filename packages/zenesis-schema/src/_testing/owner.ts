import { jest } from "@jest/globals"
import { REGISTER } from "@lib"

/**
 * Creates a stub owner that registers each thing as `<n>/<name>`, where `n` counts up from 0 per
 * owner. Unnamed things register as `<n>/`.
 */
export function owner() {
    let id = 0
    return {
        [REGISTER]: jest.fn((thing: { name?: unknown }) => `${id++}/${thing.name ?? ""}`)
    }
}
