import { Icon } from "@hamur/icon/html"
import { Link, useAsyncData, useHead } from "@hamur/adapter-html"
import type { HtmlProps } from "@hamur/adapter-html"
import { Search } from "../components/search.ts"
import { loadSections } from "../lib/docs.ts"
import site from "../scripts/site.ts?script"
import "../styles/main.css"
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url"

const REPO = "https://github.com/productdevbook/etiket"

export default function DefaultLayout({ route, children }: HtmlProps): string {
  // @hamur/fonts finds no preload when Vercel pins the stylesheet URL with ?dpl=.
  useHead({
    script: [site],
    link: [{ rel: "preload", as: "font", type: "font/woff2", href: inter, crossorigin: "" }],
  })
  const { data } = useAsyncData("docs-sections", loadSections)
  const tab = (to: string, label: string, current: boolean) =>
    Link({
      to,
      class:
        "py-1 text-muted hover:text-heading aria-[current]:font-medium aria-[current]:text-heading",
      children: label,
      ...(current && { "aria-current": "true" }),
    })
  const path = route.path.replace(/(.)\/$/, "$1")
  const docs =
    path === "/docs" || data?.some((section) => section.pages.some((page) => page.path === path))
  return `<div class="flex min-h-dvh flex-col">
  <a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-canvas focus:px-3 focus:py-2">Skip to content</a>
  <header class="border-b border-line bg-band">
    <div class="mx-auto flex h-14 max-w-7xl items-center gap-5 px-4 sm:gap-7 sm:px-6">
      ${Link({
        to: "/",
        class: "flex items-center gap-2 text-base font-medium tracking-tight text-heading",
        children: `${Icon({ name: "etiket:logo", size: 22 })}etiket`,
      })}
      <nav class="flex items-center gap-4 sm:gap-6" aria-label="Site">${tab("/", "Playground", path === "/")}${tab("/docs", "Docs", docs === true)}</nav>
      <div class="ml-auto flex items-center gap-3">
        ${data ? Search(data) : ""}
        <a href="${REPO}" class="text-muted hover:text-heading" rel="noreferrer" aria-label="etiket on GitHub">${Icon({ name: "etiket:github", size: 18 })}</a>
      </div>
    </div>
  </header>
  <div id="content" class="flex flex-1 flex-col" tabindex="-1">${children}</div>
  <footer class="border-t border-line">
    <div class="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-6 text-[13px] text-muted sm:px-6">
      <span>MIT licensed. Codes are drawn in your browser; the data you put in them stays there.</span>
      <span class="flex gap-5"><a class="hover:text-heading" href="https://www.npmjs.com/package/etiket" rel="noreferrer">npm</a><a class="hover:text-heading" href="${REPO}/releases" rel="noreferrer">Releases</a><a class="hover:text-heading" href="${REPO}/issues" rel="noreferrer">Issues</a></span>
    </div>
  </footer>
</div>`
}
