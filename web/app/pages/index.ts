import { useHead } from "@hamur/adapter-html"
import "../assets/main.css"
import body from "../playground.html?raw"
import playground from "../playground.ts?script"

export default function Playground(): string {
  useHead({
    title: "etiket — Barcode & QR Code Playground",
    htmlAttrs: { lang: "en" },
    meta: [
      {
        name: "description",
        content:
          "Zero-dependency barcode & QR code generator — SVG & PNG output. 40+ formats, styled QR codes, tree-shakeable.",
      },
    ],
    link: [
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>",
      },
    ],
    script: [playground],
  })
  return body
}
