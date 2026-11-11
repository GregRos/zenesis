/** @type {import("jest").Config} */
export default {
    testEnvironment: "node",
    testMatch: ["<rootDir>/test/**/*.test.ts"],
    extensionsToTreatAsEsm: [".ts"],
    moduleNameMapper: {
        "^@lib$": "<rootDir>/lib/index.ts",
        "^@lib/(.*)$": "<rootDir>/lib/$1",
        "^(\\.{1,2}/.*)\\.js$": "$1"
    },
    transform: {
        "^.+\\.tsx?$": [
            "ts-jest",
            { tsconfig: "test/tsconfig.json", useESM: true }
        ]
    }
}

