// esbuild drops "use client" from bundled entries, and the stylesheet comes from src/styles.ts.
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"

for (const file of ["dist/index.js", "dist/index.cjs"]) {
  writeFileSync(file, `"use client";\n${readFileSync(file, "utf8")}`)
}
const { STYLE_CSS } = createRequire(import.meta.url)("../dist/styles.cjs")
writeFileSync("dist/styles.css", STYLE_CSS.trimStart())
