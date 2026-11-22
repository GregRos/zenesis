import { REGISTER, ZsWorld, type ZsOwner } from "@zenesis/schema"

let nextId = 0
export const testOwner: ZsOwner = {
    [REGISTER]: () => `test:${nextId++}`
}

export function testWorld() {
    return ZsWorld.create("test")
}

