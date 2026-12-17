import { confirm } from "./confirm.ts"

document.addEventListener("click", (event) => {
  const copy = (event.target as Element).closest<HTMLElement>("[data-copy-text], [data-copy]")
  if (!copy) return
  const code = copy.closest("figure")?.querySelector("pre")?.textContent
  void confirm(copy, copy.dataset.copyText ?? code ?? "")
})

const menu = document.querySelector("nav.sticky")
const current = menu?.querySelector<HTMLElement>("[aria-current=page]")
if (menu && current) {
  const box = current.getBoundingClientRect()
  if (box.bottom > menu.getBoundingClientRect().bottom)
    menu.scrollTop = box.top - menu.getBoundingClientRect().top - menu.clientHeight / 2
}

const search = document.querySelector<HTMLElement>("#search")
const trigger = search?.querySelector("button")
if (search && trigger) {
  let loading: Promise<unknown> | undefined
  let ready = false
  const load = () =>
    (loading ??= import(search.dataset.script!).then(() => {
      ready = true
    }))
  const open = async (event: Event) => {
    if (ready) return
    event.preventDefault()
    event.stopImmediatePropagation()
    await load()
    if (!document.querySelector("hamur-spotlight-popup[data-open]")) trigger.click()
  }
  trigger.addEventListener("pointerenter", load)
  trigger.addEventListener("focus", load)
  trigger.addEventListener("click", open, { capture: true })
  window.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") void open(event)
  })
}
