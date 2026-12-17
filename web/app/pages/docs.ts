import { useAsyncData, useHead } from "@hamur/adapter-html"
import { queryCollection } from "@hamur/content/query"
import { DocsPage } from "../components/docs.ts"

export default function DocsHome(): string {
  useHead({ title: "Documentation" })
  const { data } = useAsyncData("docs-home", () => queryCollection("docs").path("/").first())
  return data ? DocsPage(data) : ""
}
