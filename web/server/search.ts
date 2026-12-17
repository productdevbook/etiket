import { searchCollection } from "@hamur/content/server"
import { defineHandler, getQuery, setHeader } from "hamur/server"

export const searchDocs = defineHandler({
  route: "/api/search",
  method: "GET",
  async handler(_, { event }) {
    const { q = "" } = getQuery(event)
    const hits = await searchCollection(event, "docs", String(q).slice(0, 100), { limit: 8 })
    setHeader(event, "cache-control", "public, max-age=300, s-maxage=86400")
    return hits.map(({ id, title, titles }) => ({
      id: id.replace(/^\/(?=#|$)/, "/docs"),
      title,
      page: titles[0] ?? "",
    }))
  },
})
