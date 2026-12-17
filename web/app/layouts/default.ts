import { Link, useAsyncData, useHead } from "@hamur/adapter-html"
import type { HtmlProps } from "@hamur/adapter-html"
import { Search } from "../components/search.ts"
import { loadSections } from "../lib/docs.ts"
import { ICONS } from "../lib/icons.ts"
import site from "../scripts/site.ts?script"
import "../styles/main.css"

const REPO = "https://github.com/productdevbook/etiket"

export default function DefaultLayout({ route, children }: HtmlProps): string {
  useHead({ script: [site] })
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
        children: `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#c2410c"/><path d="M7 8h2v16H7zM11 8h4v16h-4zM17 8h1v16h-1zM20 8h3v16h-3zM24.500 8h1v16h-1z" fill="#fff"/></svg>etiket`,
      })}
      <nav class="flex items-center gap-4 sm:gap-6" aria-label="Site">${tab("/", "Playground", path === "/")}${tab("/docs", "Docs", docs === true)}</nav>
      <div class="ml-auto flex items-center gap-3">
        ${data ? Search(data) : ""}
        <a href="${REPO}" class="text-muted hover:text-heading" rel="noreferrer" aria-label="etiket on GitHub">${ICONS.github}</a>
      </div>
    </div>
  </header>
  <div id="content" class="flex flex-1 flex-col" tabindex="-1">${children}</div>
  <footer class="border-t border-line">
    <div class="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-6 text-[13px] text-muted sm:px-6">
      <span>MIT licensed. Codes are drawn in your browser; nothing you type is sent anywhere.</span>
      <span class="flex gap-5"><a class="hover:text-heading" href="https://www.npmjs.com/package/etiket" rel="noreferrer">npm</a><a class="hover:text-heading" href="${REPO}/releases" rel="noreferrer">Releases</a><a class="hover:text-heading" href="${REPO}/issues" rel="noreferrer">Issues</a></span>
    </div>
  </footer>
</div>`
}
