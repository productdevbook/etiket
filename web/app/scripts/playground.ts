import "@hamur/ui-web/color-picker"
import "@hamur/ui-web/color-swatch"
import "@hamur/ui-web/color-swatch-picker"
import "@hamur/ui-web/number-field"
import "@hamur/ui-web/segment-group"
import "@hamur/ui-web/select"
import "@hamur/ui-web/slider"
import "@hamur/ui-web/switch"
import "@hamur/ui-web/tabs"
import { LINEAR, MATRIX, POSTAL } from "../lib/formats.ts"
import type { Format } from "../lib/formats.ts"
import { DRAWINGS, run, source } from "./calls.ts"
import type { Drawing } from "./calls.ts"
import { confirm } from "./confirm.ts"

const PICKERS: Record<string, { prefix: string; formats: Format[] }> = {
  barcode: { prefix: "bc", formats: LINEAR },
  "2d": { prefix: "m2d", formats: MATRIX },
}
const DOCS: Record<string, [path: string, label: string]> = {
  qr: ["/qr-code", "QR Code docs"],
  helpers: ["/getting-started/helpers", "Helper docs"],
}

type Control = HTMLElement & { value: unknown; checked?: boolean }

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

export default function playground() {
  const values = new Map<string, string>()
  const controls = new Map<string, Control & { items?: unknown }>()
  const value = (id: string) => values.get(id) ?? ""
  const tabs = $<Control>("tabs")
  const preview = $("preview")
  let tab = "barcode"
  let drawing: Drawing | undefined
  let svg = ""
  let png: Uint8Array | undefined
  let image = ""
  let frame = 0

  function set(id: string, next: string) {
    const control = controls.get(id)!
    values.set(id, next)
    if (control.localName === "hamur-switch") control.checked = next === "true"
    else if (control.localName === "hamur-number-field")
      control.value = next === "" ? null : Number(next)
    else if (control.localName === "hamur-slider") control.value = Number(next)
    else control.value = next
  }

  function changed(id: string) {
    for (const block of document.querySelectorAll<HTMLElement>(`[data-when="${id}"]`))
      block.hidden = !block.dataset.values!.split(" ").includes(value(id))
    const picker = PICKERS[tab]
    if (picker && id === `${picker.prefix}-type`) {
      const format = picker.formats.find((entry) => entry.value === value(id))!
      set(`${picker.prefix}-data`, format.sample)
      const hint = $(`${picker.prefix}-hint`)
      hint.textContent = format.hint ?? ""
      hint.hidden = !format.hint
      if (tab === "barcode") set("bc-height", POSTAL.includes(format.value) ? "40" : "80")
    }
    if (!id || id.endsWith("-type")) remember()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  }

  function remember() {
    const picker = PICKERS[tab]
    const hash = picker ? `#${tab}/${value(`${picker.prefix}-type`)}` : `#${tab}`
    history.replaceState(history.state, "", hash === "#barcode/code128" ? location.pathname : hash)
  }

  async function draw() {
    const wantsPNG = value("output") === "png"
    const error = $("error")
    const note = $("note")
    error.hidden = true
    svg = ""
    png = undefined
    URL.revokeObjectURL(image)
    try {
      drawing = DRAWINGS[tab]!(value)
      const current = drawing
      const call = wantsPNG && current.png ? current.png : current.svg
      $("code").textContent = source(call, call === current.png ? "png" : "svg")
      svg = run(current.svg) as string
      if (wantsPNG) {
        const bytes = current.png ? (run(current.png) as Uint8Array) : await toPNG(svg)
        if (current !== drawing) return
        png = bytes
        image = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "image/png" }))
        preview.innerHTML = `<img src="${image}" alt="PNG preview" class="[image-rendering:pixelated]" />`
      } else preview.innerHTML = svg
      note.textContent =
        (wantsPNG && (current.png ? current.note : "Converted from the SVG by your browser.")) || ""
      note.hidden = !note.textContent
    } catch (cause) {
      preview.replaceChildren()
      note.hidden = true
      error.textContent = (cause as Error).message
      error.hidden = false
    }
    for (const id of ["copy-svg", "download"])
      $<HTMLButtonElement>(id).disabled = !(id === "download" && wantsPNG ? png : svg)
    $("download-kind").textContent = wantsPNG ? "PNG" : "SVG"
    const picker = PICKERS[tab]
    const format = picker?.formats.find((entry) => entry.value === value(`${picker.prefix}-type`))
    const [path, label] = format ? [format.docs, `${format.label} docs`] : DOCS[tab]!
    const link = $<HTMLAnchorElement>("docs-link")
    link.href = path
    link.textContent = label
  }

  function open(hash: string) {
    const [name, type] = hash.slice(1).split("/")
    if (!name || !Object.hasOwn(DRAWINGS, name)) return
    tab = name
    tabs.value = tab
    const picker = PICKERS[tab]
    if (picker && type && picker.formats.some((entry) => entry.value === type)) {
      set(`${picker.prefix}-type`, type)
      changed(`${picker.prefix}-type`)
    } else changed("")
  }

  for (const part of document.querySelectorAll<Control>("hamur-tabs-tab, hamur-tabs-panel"))
    part.value = part.dataset.value
  tabs.value = tab
  tabs.addEventListener("valuechange", (event) => {
    const next = (event as CustomEvent<{ value: string | null }>).detail.value
    if (!next || next === tab) return
    tab = next
    changed("")
  })

  for (const control of document.querySelectorAll<Control>("[data-control]"))
    controls.set(control.dataset.control!, control)
  for (const [id, control] of controls) {
    if (control.dataset.items) control.items = JSON.parse(control.dataset.items)
    set(id, control.dataset.value ?? control.getAttribute("value") ?? "")
    const custom = control.localName.startsWith("hamur-")
    const name = !custom
      ? "input"
      : control.localName === "hamur-switch"
        ? "checkedchange"
        : "valuechange"
    control.addEventListener(name, (event) => {
      if (event.target !== control) return
      const next = custom ? (event as CustomEvent<{ value: unknown }>).detail.value : control.value
      values.set(id, String(next ?? ""))
      changed(id)
    })
  }

  const save = (blob: Blob, name: string) => {
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    URL.revokeObjectURL(link.href)
  }
  $("copy-svg").addEventListener("click", (event) =>
    confirm(event.currentTarget as HTMLElement, svg),
  )
  $("copy-code").addEventListener("click", (event) =>
    confirm(event.currentTarget as HTMLElement, $("code").textContent ?? ""),
  )
  $("download").addEventListener("click", () => {
    const name = drawing!.name
    if (png) save(new Blob([png as BlobPart], { type: "image/png" }), `${name}.png`)
    else save(new Blob([svg], { type: "image/svg+xml" }), `${name}.svg`)
  })

  addEventListener("hashchange", () => open(location.hash))
  if (location.hash) open(location.hash)
  void draw()
}

async function toPNG(svg: string): Promise<Uint8Array> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth * 2
    canvas.height = image.naturalHeight * 2
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) throw new Error("The browser could not draw the PNG")
    return new Uint8Array(await blob.arrayBuffer())
  } finally {
    URL.revokeObjectURL(url)
  }
}
