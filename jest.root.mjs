import { fileURLToPath } from "node:url"

const compilerResolver = fileURLToPath(new URL("./jest.compiler-resolver.cjs", import.meta.url))
const compilerTransform = fileURLToPath(new URL("./jest.compiler-transform.cjs", import.meta.url))

/** @type {import("jest").Config} */
export default {
    testEnvironment: "node",
    testMatch: ["<rootDir>/test/**/*.test.ts"],
    extensionsToTreatAsEsm: [".ts"],
    moduleNameMapper: {
        "^@lib$": "<rootDir>/dist/lib/index.js",
        "^@lib/(.*)$": "<rootDir>/dist/lib/$1"
    },
    resolver: compilerResolver,
    transform: {
        "^.+\\.test\\.ts$": compilerTransform
    }
}

