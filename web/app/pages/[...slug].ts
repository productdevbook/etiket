import { useContentPage } from "@hamur/content/html"
import { DocsPage } from "../components/docs.ts"

export default function ContentPage(): string {
  const page = useContentPage("docs")
  return page ? DocsPage(page) : ""
}
