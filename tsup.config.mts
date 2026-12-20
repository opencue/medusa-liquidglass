import { defineConfig } from "tsup"

export default defineConfig({
  entry: { index: "src/index.ts", styles: "src/styles.ts" },
  format: ["esm", "cjs"],
  dts: { entry: { index: "src/index.ts" } },
  // The WebGL engine stays a chunk of its own, loaded only where glass draws.
  splitting: true,
  minify: true,
  clean: true,
  external: ["react", "react-dom"],
  esbuildOptions(options) {
    options.jsx = "automatic"
  },
})
