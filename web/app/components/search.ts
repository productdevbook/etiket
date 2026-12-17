import { Icon } from "@hamur/icon/html"
import { escapeHtml } from "../lib/html.ts"
import type { DocsSection } from "../lib/docs.ts"
import script from "../scripts/search.ts?script"

const ITEM =
  "block cursor-pointer rounded-lg px-3 py-2 text-sm text-heading data-highlighted:bg-band"

export function Search(groups: DocsSection[]): string {
  const items = groups.map(({ title, pages }) => ({
    value: title,
    items: pages.map((page) => `${title} ${page.title}`),
  }))
  const list = groups
    .map(
      ({ title, pages }) => `<hamur-spotlight-group class="block pb-2">
<hamur-spotlight-group-label class="block px-3 pt-2 pb-1 text-xs text-muted">${escapeHtml(title)}</hamur-spotlight-group-label>${pages
        .map(
          (page) =>
            `<hamur-spotlight-item class="${ITEM}" value="${escapeHtml(`${title} ${page.title}`)}" data-href="${escapeHtml(page.path)}">${escapeHtml(page.title)}</hamur-spotlight-item>`,
        )
        .join("")}</hamur-spotlight-group>`,
    )
    .join("")
  return `<hamur-spotlight id="search" class="block" hotkey="Mod+K" data-script="${script.src}" data-items="${escapeHtml(JSON.stringify(items))}">
  <hamur-spotlight-trigger><button type="button" class="button px-2.5 font-normal text-muted sm:w-52 sm:justify-start" aria-label="Search the docs">${Icon({ name: "etiket:search", size: 16 })}<span class="max-sm:hidden">Search the docs</span></button></hamur-spotlight-trigger>
  <hamur-spotlight-portal>
    <hamur-spotlight-backdrop class="fixed inset-0 z-40 block bg-black/30 dark:bg-black/60"></hamur-spotlight-backdrop>
    <hamur-spotlight-popup class="fixed inset-x-4 top-[12vh] z-50 mx-auto block max-w-xl overflow-hidden rounded-xl border border-line-strong bg-canvas shadow-xl shadow-black/20 outline-none">
      <hamur-spotlight-title class="sr-only">Search the docs</hamur-spotlight-title>
      <hamur-spotlight-input class="block border-b border-line"><input class="h-12 w-full bg-transparent px-4 text-[15px] text-heading outline-none placeholder:text-muted" placeholder="Search formats and guides" aria-label="Search" /></hamur-spotlight-input>
      <hamur-spotlight-empty><div class="px-4 py-8 text-center text-muted">Nothing found.</div></hamur-spotlight-empty>
      <hamur-spotlight-list class="block max-h-[50vh] overflow-y-auto p-2">${list}<hamur-spotlight-group class="block pb-2 not-has-[hamur-spotlight-item]:hidden" data-search-results><hamur-spotlight-group-label class="block px-3 pt-2 pb-1 text-xs text-muted">In the pages</hamur-spotlight-group-label><template><hamur-spotlight-item class="${ITEM}"></hamur-spotlight-item></template></hamur-spotlight-group></hamur-spotlight-list>
    </hamur-spotlight-popup>
  </hamur-spotlight-portal>
</hamur-spotlight>`
}
