import content from "@hamur/content"
import fonts from "@hamur/fonts"
import seo from "@hamur/seo"
import tailwind from "@hamur/tailwind"
import { defineConfig } from "hamur"
import type {} from "@hamur/seo"

export default defineConfig(() => ({
  framework: "html",
  use: [
    tailwind(),
    content({ prerender: true }),
    fonts({ families: [{ name: "Inter", provider: "npm", weights: ["100 900"] }] }),
    seo({ sitemap: { sources: ["/_sitemap/docs"] }, linkChecker: { failOnError: true } }),
  ],
  site: {
    url: "https://etiket.productdevbook.com",
    name: "etiket",
    description:
      "Zero-dependency barcode & QR code generator — SVG & PNG output. 40+ formats, styled QR codes, tree-shakeable.",
  },
  app: {
    scripts: false,
    head: {
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "theme-color", content: "#ffffff", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#111315", media: "(prefers-color-scheme: dark)" },
        { property: "og:image", content: "/cover.jpg" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "628" },
      ],
    },
  },
  markdown: { highlight: { theme: { light: "github-light", dark: "github-dark" } } },
  routeRules: { "/": { prerender: true }, "/docs": { prerender: true } },
  hooks: {
    "prerender:routes": (routes) => {
      routes.add("/sitemap.xml")
      routes.add("/robots.txt")
    },
  },
}))
