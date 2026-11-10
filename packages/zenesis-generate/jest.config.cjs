const common = require("../../jest.root.cjs")

/** @type {import("jest").Config} */
module.exports = {
    rootDir: ".",
    ...common,
    extensionsToTreatAsEsm: [".ts"],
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
