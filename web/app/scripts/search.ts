import "@hamur/ui-web/spotlight"

const search = document.querySelector<HTMLElement & { items: unknown }>("#search")!
search.items = JSON.parse(search.dataset.items!)

document.addEventListener("click", (event) => {
  const page = (event.target as Element).closest<HTMLElement>("hamur-spotlight-item")
  if (page) location.assign(page.dataset.href!)
})
