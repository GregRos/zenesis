/** @type {import("jest").Config} */
export default {
    testEnvironment: "node",
    extensionsToTreatAsEsm: [".ts"],
    testMatch: ["<rootDir>/test/**/*.test.ts"],
    moduleNameMapper: {
        "^@lib$": "<rootDir>/lib/index.ts",
        "^@lib/(.*)$": "<rootDir>/lib/$1"
    },
    transform: {
        "^.+\\.ts$": [
            "babel-jest",
            {
                babelrc: false,
                configFile: false,
                presets: ["@babel/preset-typescript"]
            }
        ]
    }
}
