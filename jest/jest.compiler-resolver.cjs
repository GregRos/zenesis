const fs = require("node:fs")
const path = require("node:path")
const { assertCompiledIsFresh } = require("./jest.compiler-freshness.cjs")

// Folders whose test files are compiled into `dist-test/<folder>/...`.
const TEST_SOURCE_DIRS = ["test", "src"]

module.exports = (request, options) => {
    if (path.isAbsolute(request) && fs.existsSync(request)) {
        return request
    }
    const fromSourceDir = TEST_SOURCE_DIRS.some(dir => {
        const root = path.join(options.rootDir, dir)
        return options.basedir === root || options.basedir.startsWith(root + path.sep)
    })
    if (request.startsWith(".") && fromSourceDir) {
        const compiledRoot = path.join(options.rootDir, "dist-test")
        const compiledBasedir = path.join(
            compiledRoot,
            path.relative(options.rootDir, options.basedir)
        )
        const resolved = options.defaultResolver(request, {
            ...options,
            basedir: compiledBasedir
        })
        // A test helper (e.g. d-helpers.ts) loaded from dist-test: check it's not stale.
        if (resolved.startsWith(compiledRoot + path.sep) && resolved.endsWith(".js")) {
            const source = path.join(
                options.rootDir,
                path.relative(compiledRoot, resolved).replace(/\.js$/, ".ts")
            )
            if (fs.existsSync(source)) {
                assertCompiledIsFresh(source, resolved, options.rootDir)
            }
        }
        return resolved
    }
    return options.defaultResolver(request, options)
}
