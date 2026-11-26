const fs = require("node:fs")
const path = require("node:path")

/**
 * Jest runs the compiled output in `dist-test`, not the `.ts` sources in `test`. If the
 * test build hasn't run (or crashed) since a `.ts` file changed, that output is stale and
 * Jest would silently run old code. Throw instead.
 *
 * A source only counts as stale if it's newer than both its compiled file and the test
 * project's `.tsbuildinfo`. `tsc -b` doesn't re-emit files whose content is unchanged
 * (e.g. after `git checkout` or a save with no edits), but it does bump the buildinfo,
 * so this avoids false alarms. Builds with type errors still emit (no `noEmitOnError`),
 * so they also produce fresh output.
 */
function assertCompiledIsFresh(sourcePath, compiledPath, rootDir) {
    const rel = p => path.relative(rootDir, p).replaceAll(path.sep, "/")
    if (!fs.existsSync(compiledPath)) {
        throw new Error(
            `Compiled test output is missing: ${rel(compiledPath)} (for ${rel(sourcePath)}).\n` +
                `The test build probably failed or hasn't run. Run \`yarn build\`.`
        )
    }
    const sourceTime = fs.statSync(sourcePath).mtimeMs
    if (sourceTime <= fs.statSync(compiledPath).mtimeMs) return
    if (sourceTime <= lastBuildTime(rootDir)) return
    throw new Error(
        `Compiled test output is stale: ${rel(sourcePath)} changed after the last test build.\n` +
            `The test build probably failed or hasn't run since the last edit. Run \`yarn build\`.`
    )
}

function lastBuildTime(rootDir) {
    const outDir = path.join(rootDir, "dist-test")
    let latest = 0
    for (const name of fs.readdirSync(outDir)) {
        if (name.endsWith(".tsbuildinfo")) {
            latest = Math.max(latest, fs.statSync(path.join(outDir, name)).mtimeMs)
        }
    }
    return latest
}

module.exports = { assertCompiledIsFresh }
