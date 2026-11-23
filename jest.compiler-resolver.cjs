const fs = require("node:fs")
const path = require("node:path")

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
            "dist",
            "test",
            path.relative(path.join(options.rootDir, "test"), options.basedir)
        )
        return options.defaultResolver(request, {
            ...options,
            basedir: compiledBasedir
        })
    }
    return options.defaultResolver(request, options)
}
