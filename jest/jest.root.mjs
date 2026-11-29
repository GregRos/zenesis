import { fileURLToPath } from "node:url"

const compilerResolver = fileURLToPath(new URL("./jest.compiler-resolver.cjs", import.meta.url))
const compilerTransform = fileURLToPath(new URL("./jest.compiler-transform.cjs", import.meta.url))

/** @type {import("jest").Config} */
export default {
    roots: ["<rootDir>"],
    testEnvironment: "node",
    testMatch: ["**/test/**/*.test.ts", "**/src/**/*.test.ts"],
    extensionsToTreatAsEsm: [".ts"],
    moduleNameMapper: {
        "^@lib$": "<rootDir>/dist/index.js",
        "^@lib/(.*)$": "<rootDir>/dist/$1"
    },
    resolver: compilerResolver,
    transform: {
        "^.+\\.test\\.ts$": compilerTransform
    },
    testPathIgnorePatterns: ["<rootDir>/.claude"]
}

