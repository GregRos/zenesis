const fs = require("node:fs")
const path = require("node:path")
const { assertCompiledIsFresh } = require("./jest.compiler-freshness.cjs")

module.exports = (request, options) => {
    if (path.isAbsolute(request) && fs.existsSync(request)) {
        return request
    }
    const sourceRoot = path.join(options.rootDir, "test") + path.sep
    if (
        request.startsWith(".") &&
        (options.basedir === path.join(options.rootDir, "test") ||
            options.basedir.startsWith(sourceRoot))
    ) {
        const compiledBasedir = path.join(
            options.rootDir,
            "dist-test",
            path.relative(path.join(options.rootDir, "test"), options.basedir)
        )
        const resolved = options.defaultResolver(request, {
            ...options,
            basedir: compiledBasedir
        })
        // A test helper (e.g. d-helpers.ts) loaded from dist-test: check it's not stale.
        const compiledRoot = path.join(options.rootDir, "dist-test") + path.sep
        if (resolved.startsWith(compiledRoot) && resolved.endsWith(".js")) {
            const source = path.join(
                options.rootDir,
                "test",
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
