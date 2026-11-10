/** @type {import("jest").Config} */
const common = {
    testEnvironment: "node",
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
                presets: [
                    ["@babel/preset-typescript", { allowDeclareFields: true }]
                ],
                plugins: ["@babel/plugin-transform-modules-commonjs"]
            }
        ]
    }
}

module.exports = common
