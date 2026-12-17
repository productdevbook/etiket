import { defineCollection, defineContentConfig } from "@hamur/content"

export default defineContentConfig({
  collections: {
    docs: defineCollection({ type: "page", source: { include: "**/*.md", cwd: "../../docs" } }),
  },
})
