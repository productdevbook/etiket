import "@hamur/ui-web/spotlight"
import { escapeHtml } from "../lib/html.ts"

interface Hit {
  id: string
  title: string
  page: string
}
type Group = { value: string; items: string[] }
type Spotlight = HTMLElement & {
  items: Group[]
  filter: (item: string, query: string) => boolean
}

const HIT = "hit:"
const search = document.querySelector<Spotlight>("#search")!
const pages = JSON.parse(search.dataset.items!) as Group[]

let timer: ReturnType<typeof setTimeout> | undefined
let asked = ""

function show(hits: Hit[]) {
  const results = document.querySelector("[data-search-results]")
  const template = results?.querySelector("template")
  if (!results || !template) return
  for (const old of results.querySelectorAll("hamur-spotlight-item")) old.remove()
  for (const { id, title, page } of hits) {
    const item = template.content.firstElementChild!.cloneNode(true) as HTMLElement
    item.setAttribute("value", HIT + id)
    item.dataset.href = id
    item.innerHTML = `${escapeHtml(title)}${page ? `<span class="block text-[13px] text-muted">${escapeHtml(page)}</span>` : ""}`
    results.append(item)
  }
  search.items = hits.length
    ? [...pages, { value: "results", items: hits.map(({ id }) => HIT + id) }]
    : pages
}

async function ask(query: string) {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
  if (asked === query) show(response.ok ? ((await response.json()) as Hit[]) : [])
}

search.filter = (item, query) =>
  item.startsWith(HIT) ? query !== "" : item.toLowerCase().includes(query.trim().toLowerCase())
search.items = pages

search.addEventListener("valuechange", (event) => {
  asked = String((event as CustomEvent<{ value: string }>).detail.value).trim()
  clearTimeout(timer)
  if (asked.length < 2) return show([])
  const query = asked
  timer = setTimeout(() => void ask(query).catch(() => show([])), 150)
})

document.addEventListener("click", (event) => {
  const page = (event.target as Element).closest<HTMLElement>("hamur-spotlight-item")
  if (page) location.assign(page.dataset.href!)
})
