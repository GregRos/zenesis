/** @type {import("jest").Config} */
export default {
    testEnvironment: "node",
    testMatch: ["<rootDir>/test/**/*.test.ts"],
    moduleNameMapper: {
        "^@lib$": "<rootDir>/lib/index.ts",
        "^@lib/(.*)$": "<rootDir>/lib/$1"
    },
    transform: {
        "^.+\\.tsx?$": ["ts-jest", { tsconfig: "test/tsconfig.json",
            
         }]
    },
}

