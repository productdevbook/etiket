import { Icon } from "@hamur/icon/html"
import { useHead } from "@hamur/adapter-html"
import { barcode } from "../../../src/index.ts"
import {
  BarcodeControls,
  HelperControls,
  MatrixControls,
  QRControls,
} from "../components/controls.ts"
import { Segments } from "../components/ui.ts"
import { escapeHtml } from "../lib/html.ts"
import playground from "../scripts/playground.ts?script"

const TABS: Array<[value: string, label: string, controls: () => string]> = [
  ["barcode", "Barcodes", BarcodeControls],
  ["qr", "QR Code", QRControls],
  ["2d", "2D codes", MatrixControls],
  ["helpers", "Ready-made QR", HelperControls],
]

const CODE = `import { barcode } from "etiket"

const svg = barcode("Hello World")`

export default function Playground(): string {
  useHead({
    title: "Barcode & QR Code Playground",
    script: [playground],
  })
  const tabs = TABS.map(
    ([value, label]) =>
      `<hamur-tabs-tab data-value="${value}"><button type="button" class="-mb-px cursor-pointer border-b-2 border-transparent py-3 text-sm whitespace-nowrap text-muted hover:text-heading data-active:border-mark data-active:font-medium data-active:text-heading">${label}</button></hamur-tabs-tab>`,
  ).join("")
  const panels = TABS.map(
    ([value, , controls], index) =>
      `<hamur-tabs-panel class="block" data-value="${value}" keep-mounted${index ? " hidden" : ""}>${controls()}</hamur-tabs-panel>`,
  ).join("")
  return `<main class="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 sm:px-6">
  <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-10 pb-6">
    <div>
      <h1 class="text-2xl font-medium tracking-tight text-heading sm:text-3xl">Make a barcode or QR code</h1>
      <p class="mt-2 max-w-xl text-[15px] text-muted">Every format of the zero-dependency TypeScript library, as SVG or PNG, with the code that draws it.</p>
    </div>
    <button type="button" class="button font-mono text-[13px] font-normal" data-copy-text="npm install etiket">npm install etiket ${Icon({ name: "etiket:copy", size: 16 })}</button>
  </div>
  <hamur-tabs id="tabs" class="block">
    <hamur-tabs-list class="flex gap-4 overflow-x-auto border-b border-line sm:gap-6 [scrollbar-width:none]" aria-label="Kind of code" activate-on-focus>${tabs}</hamur-tabs-list>
    <div class="mt-6 grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section class="min-w-0 max-lg:order-2" aria-label="Options">${panels}</section>
      <section class="min-w-0 lg:sticky lg:top-6" aria-label="Result">
        <div class="flex flex-wrap items-center justify-between gap-3">
          ${Segments({
            id: "output",
            label: "Output",
            value: "svg",
            options: [
              ["svg", "SVG"],
              ["png", "PNG"],
            ],
          })}
          <div class="flex gap-2">
            <button type="button" class="button" id="copy-svg">${Icon({ name: "etiket:copy", size: 16 })} <span>Copy <span class="max-sm:hidden">SVG</span></span></button>
            <button type="button" class="button button-primary" id="download">${Icon({ name: "etiket:download", size: 16 })} <span>Download <span id="download-kind" class="max-sm:hidden">SVG</span></span></button>
          </div>
        </div>
        <div class="mt-3 overflow-hidden rounded-xl border border-line">
          <div id="preview" class="grid h-64 text-black place-items-center overflow-auto bg-white p-6 sm:h-96 [&_img]:max-h-full [&_img]:max-w-full [&_svg]:h-auto [&_svg]:max-h-full [&_svg]:max-w-full">${barcode("Hello World")}</div>
          <p id="error" role="alert" class="border-t border-line bg-danger-band px-4 py-3 text-[13px] text-danger" hidden></p>
          <p id="note" class="border-t border-line bg-band px-4 py-3 text-[13px] text-muted" hidden></p>
          <div class="border-t border-line bg-band">
            <div class="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
              <a id="docs-link" href="/barcodes/code128" class="text-[13px] text-muted underline decoration-line-strong underline-offset-3 hover:text-heading">Code 128 docs</a>
              <button type="button" class="button h-8 border-transparent bg-transparent px-2.5 text-[13px]" id="copy-code">${Icon({ name: "etiket:copy", size: 16 })} Copy code</button>
            </div>
            <pre class="max-h-80 overflow-auto px-4 pb-4 font-mono text-[13px] leading-6 text-heading"><code id="code">${escapeHtml(CODE)}</code></pre>
          </div>
        </div>
      </section>
    </div>
  </hamur-tabs>
</main>`
}
