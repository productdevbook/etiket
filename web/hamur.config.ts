import { defineConfig } from "hamur"

export default defineConfig(() => ({
  framework: "html",
  app: { scripts: false },
  routeRules: { "/": { prerender: true } },
}))
