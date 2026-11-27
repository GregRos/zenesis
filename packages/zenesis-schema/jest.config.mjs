import common from "../../jest/jest.root.mjs"
/** @type {import("jest").Config} */
export default {
    rootDir: ".",
    ...common,
    moduleNameMapper: {
        ...common.moduleNameMapper,
        "^@testing$": "<rootDir>/dist-test/src/_testing/index.js"
    }
}
