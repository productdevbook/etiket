import { queryCollection } from "@hamur/content/query"

export interface DocsPage {
  title: string
  path: string
}
export interface DocsSection {
  title: string
  pages: DocsPage[]
}

const SECTIONS: Array<[path: string, title: string]> = [
  ["/getting-started", "Getting started"],
  ["/barcodes", "Barcodes"],
  ["/qr-code", "QR Code"],
  ["/2d-codes", "2D codes"],
  ["/postal", "Postal"],
  ["/rendering", "Rendering"],
  ["/api", "API"],
]
const START = [
  "installation",
  "quick-start",
  "frameworks",
  "cli",
  "helpers",
  "validation",
  "error-handling",
  "typescript",
  "migration",
]

const rank = (path: string): number => {
  const index = START.indexOf(path.replace("/getting-started/", ""))
  return index < 0 ? START.length : index
}

export async function loadSections(): Promise<DocsSection[]> {
  const rows = await queryCollection("docs").select("path", "title").all()
  const entries = rows.map(({ path, title = path }) => ({ path, title }))
  return SECTIONS.map(([path, title]) => {
    const pages = entries
      .filter((entry) => entry.path === path || entry.path.startsWith(`${path}/`))
      .sort(
        (a, b) =>
          Number(b.path === path) - Number(a.path === path) ||
          rank(a.path) - rank(b.path) ||
          a.title.localeCompare(b.title, "en", { numeric: true }),
      )
    return {
      title,
      pages: pages.map((page) => ({
        path: page.path,
        title: page.path === path && pages.length > 1 ? "Overview" : page.title,
      })),
    }
  })
}
