const fs = require("node:fs")
const path = require("node:path")
const { assertCompiledIsFresh } = require("./jest.compiler-freshness.cjs")

// The test project's rootDir is the package root, so `<pkg>/a/b.ts` compiles to
// `<pkg>/dist-test/a/b.js` (tests may live in `test/` or next to their sources in `src/`).
function compiledPath(sourcePath, rootDir) {
    const relative = path.relative(rootDir, sourcePath)
    return path.join(rootDir, "dist-test", relative.replace(/\.ts$/, ".js"))
}

module.exports = {
    process(_source, sourcePath, options) {
        const output = compiledPath(sourcePath, options.config.rootDir)
        assertCompiledIsFresh(sourcePath, output, options.config.rootDir)
        const code = fs.readFileSync(output, "utf8")
        const mapPath = `${output}.map`
        const map = fs.existsSync(mapPath)
            ? JSON.parse(fs.readFileSync(mapPath, "utf8"))
            : undefined
        if (map) {
            map.sources = [sourcePath]
            map.sourcesContent = [_source]
        }
        return map ? { code, map } : { code }
    }
}
