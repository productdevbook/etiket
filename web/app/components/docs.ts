import { Link, useAsyncData } from "@hamur/adapter-html"
import { ContentRenderer } from "@hamur/content/html"
import { loadSections } from "../lib/docs.ts"
import type { DocsSection } from "../lib/docs.ts"
import { playgroundLink } from "../lib/formats.ts"
import { escapeHtml } from "../lib/html.ts"

const EDIT = "https://github.com/productdevbook/etiket/edit/main/docs"

interface Page {
  path: string
  stem: string
}

function menu(groups: DocsSection[], current: string): string {
  return groups
    .map(({ title, pages }) => {
      const links = pages
        .map((page) => {
          const active = page.path === current
          return `<li>${Link({
            to: page.path,
            class:
              "-ml-px block border-l border-transparent py-1 pl-3.5 text-muted hover:text-heading aria-[current]:border-mark aria-[current]:font-medium aria-[current]:text-heading",
            children: escapeHtml(page.title),
            ...(active && { "aria-current": "page" }),
          })}</li>`
        })
        .join("")
      return `<h2 class="mt-7 mb-2 font-medium text-heading first:mt-0">${escapeHtml(title)}</h2><ul class="border-l border-line">${links}</ul>`
    })
    .join("")
}

function contents(html: string): string {
  const links = [...html.matchAll(/<h([23]) id="([^"]+)"[^>]*>(.*?)<\/h\1>/gs)]
    .map(
      ([, depth, id, text]) =>
        `<li class="${depth === "3" ? "pl-3" : ""}"><a class="block py-1 text-muted hover:text-heading" href="#${id}">${text!.replace(/<[^>]+>/g, "")}</a></li>`,
    )
    .join("")
  return links && `<p class="mb-2 font-medium text-heading">On this page</p><ul>${links}</ul>`
}

export function DocsPage(page: Page): string {
  const { data: groups = [] } = useAsyncData("docs-sections", loadSections)
  const html = ContentRenderer({ value: page as never })
  const pages = groups.flatMap((group) =>
    group.pages.map((entry) => ({ ...entry, group: group.title })),
  )
  const at = pages.findIndex((entry) => entry.path === page.path)
  const step = (entry: (typeof pages)[number] | undefined, label: string, side: string) =>
    entry
      ? Link({
          to: entry.path,
          class: `block rounded-xl border border-line px-4 py-3 hover:border-line-strong hover:bg-band ${side}`,
          children: `<span class="block text-[13px] text-muted">${label}</span><span class="font-medium text-heading">${escapeHtml(entry.title === "Overview" ? entry.group : entry.title)}</span>`,
        })
      : "<span></span>"
  const nav = menu(groups, page.path)
  const play = playgroundLink(page.path)
  return `<div class="mx-auto grid w-full max-w-7xl flex-1 items-start gap-x-12 px-4 pb-16 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_13rem]">
  <details class="mt-4 rounded-lg border border-line lg:hidden"><summary class="cursor-pointer px-4 py-2.5 font-medium text-heading">All pages</summary><nav class="border-t border-line p-4" aria-label="Docs">${nav}</nav></details>
  <nav class="sticky top-0 max-h-dvh overflow-y-auto py-10 max-lg:hidden" aria-label="Docs">${nav}</nav>
  <main class="min-w-0 pt-8 lg:pt-10">
    <article class="prose max-w-3xl">${html}</article>
    <div class="mt-12 max-w-3xl">
      <div class="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
        ${play ? `<a class="font-medium text-brand hover:text-brand-hover" href="${play}">Try it in the playground</a>` : ""}
        <a class="text-muted hover:text-heading" href="${EDIT}/${escapeHtml(page.stem)}.md" rel="noreferrer">Edit this page on GitHub</a>
      </div>
      <nav class="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Previous and next page">${step(pages[at - 1], "Previous", "")}${step(pages[at + 1], "Next", "sm:text-right")}</nav>
    </div>
  </main>
  <nav class="sticky top-0 max-h-dvh overflow-y-auto py-10 text-[13px] max-xl:hidden" aria-label="On this page">${contents(html)}</nav>
</div>`
}
