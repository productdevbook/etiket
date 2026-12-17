import { queryCollection } from "@hamur/content/server"
import type { SitemapEntry } from "@hamur/seo"
import { defineHandler } from "hamur/server"

export const docsSitemap = defineHandler({
  route: "/_sitemap/docs",
  method: "GET",
  async handler(_, { event }) {
    const pages = await queryCollection(event, "docs").select("path").all()
    return pages.map((page): SitemapEntry => ({ loc: String(page.path) }))
  },
})
