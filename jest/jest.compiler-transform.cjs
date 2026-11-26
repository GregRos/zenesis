const fs = require("node:fs")
const path = require("node:path")
const { assertCompiledIsFresh } = require("./jest.compiler-freshness.cjs")

function compiledPath(sourcePath, rootDir) {
    const relative = path.relative(path.join(rootDir, "test"), sourcePath)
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
