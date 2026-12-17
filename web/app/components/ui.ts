import { Icon } from "@hamur/icon/html"
import { escapeHtml } from "../lib/html.ts"

export type Option = readonly [value: string, label: string]
export interface OptionGroup {
  label: string
  options: readonly Option[]
}

interface FieldProps {
  id: string
  label: string
  value: string
  half?: boolean
}

const LABEL = "text-[13px] font-medium text-heading"
const POPUP =
  "block origin-top overflow-hidden rounded-xl border border-line-strong bg-canvas text-heading shadow-lg shadow-black/10 outline-none"

const field = (half: boolean | undefined, body: string): string =>
  `<div class="min-w-0 ${half ? "" : "col-span-2"}">${body}</div>`

const item = ([value, label]: Option): string => `<hamur-select-item
  class="relative block cursor-default rounded-md py-1.5 pr-3 pl-8 text-sm outline-none select-none data-highlighted:bg-band"
  value="${escapeHtml(value)}"
><hamur-select-item-indicator class="absolute top-2 left-2.5 text-brand">${Icon({ name: "etiket:check", size: 14 })}</hamur-select-item-indicator><hamur-select-item-text>${escapeHtml(label)}</hamur-select-item-text></hamur-select-item>`

export function Select(
  props: FieldProps & { options: readonly Option[] | readonly OptionGroup[] },
): string {
  const { id, label, value, half, options } = props
  const groups = options.filter((entry): entry is OptionGroup => "options" in entry)
  const flat = groups.length
    ? groups.flatMap((group) => group.options)
    : (options as readonly Option[])
  const current = flat.find(([key]) => key === value)?.[1] ?? ""
  const list = groups.length
    ? groups
        .map(
          (group) =>
            `<hamur-select-group class="block pb-1"><hamur-select-group-label class="block px-2.5 pt-2 pb-1 text-xs text-muted">${escapeHtml(group.label)}</hamur-select-group-label>${group.options.map(item).join("")}</hamur-select-group>`,
        )
        .join("")
    : flat.map(item).join("")
  const items = escapeHtml(JSON.stringify(flat.map(([key, text]) => ({ value: key, label: text }))))
  return field(
    half,
    `<hamur-select class="block" data-control="${id}" data-value="${escapeHtml(value)}" data-items="${items}">
  <hamur-select-label class="${LABEL}">${escapeHtml(label)}</hamur-select-label>
  <hamur-select-trigger><button type="button" class="control mt-1.5 flex cursor-pointer items-center justify-between gap-2 text-left">
    <hamur-select-value class="truncate" placeholder="${escapeHtml(current)}"></hamur-select-value>
    <hamur-select-icon class="text-muted">${Icon({ name: "etiket:chevron", size: 14 })}</hamur-select-icon>
  </button></hamur-select-trigger>
  <hamur-select-portal><hamur-select-positioner class="z-50" side-offset="4" align-item-with-trigger="false">
    <hamur-select-popup class="${POPUP} max-h-[min(24rem,var(--available-height))] min-w-[var(--anchor-width)] overflow-y-auto p-1">
      <hamur-select-list class="block">${list}</hamur-select-list>
    </hamur-select-popup>
  </hamur-select-positioner></hamur-select-portal>
</hamur-select>`,
  )
}

export function Text(
  props: FieldProps & { type?: string; placeholder?: string; large?: boolean },
): string {
  const { id, label, value, half, type = "text", placeholder = "", large } = props
  return field(
    half,
    `<label class="${LABEL}" for="${id}">${escapeHtml(label)}</label><input id="${id}" type="${type}" class="control mt-1.5 ${large ? "h-11 font-mono" : ""}" data-control="${id}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" spellcheck="false" autocomplete="off"${type === "number" ? ' step="any"' : ""} />`,
  )
}

export function NumberInput(
  props: FieldProps & { min: number; max: number; placeholder?: string },
): string {
  const { id, label, value, half, min, max, placeholder = "" } = props
  const step =
    "grid w-8 shrink-0 cursor-pointer place-items-center text-muted hover:bg-band hover:text-heading"
  return field(
    half,
    `<label class="${LABEL}" for="${id}-input">${escapeHtml(label)}</label><hamur-number-field class="mt-1.5 block" data-control="${id}" data-value="${value}" min="${min}" max="${max}">
  <hamur-number-field-group class="flex h-9 overflow-hidden rounded-lg border border-line-strong focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/20">
    <hamur-number-field-decrement><button type="button" class="${step}" aria-label="Decrease ${escapeHtml(label.toLowerCase())}">−</button></hamur-number-field-decrement>
    <hamur-number-field-control><input id="${id}-input" class="w-full min-w-0 bg-transparent text-center text-sm text-heading tabular-nums outline-none placeholder:text-muted" value="${value}" placeholder="${escapeHtml(placeholder)}" /></hamur-number-field-control>
    <hamur-number-field-increment><button type="button" class="${step}" aria-label="Increase ${escapeHtml(label.toLowerCase())}">+</button></hamur-number-field-increment>
  </hamur-number-field-group>
</hamur-number-field>`,
  )
}

export function Slider(props: FieldProps & { min: number; max: number; step: number }): string {
  const { id, label, value, half, min, max, step } = props
  return field(
    half,
    `<hamur-slider class="block" data-control="${id}" data-value="${value}" min="${min}" max="${max}" step="${step}">
  <div class="flex justify-between"><hamur-slider-label class="${LABEL}">${escapeHtml(label)}</hamur-slider-label><hamur-slider-value class="text-[13px] text-muted tabular-nums"></hamur-slider-value></div>
  <hamur-slider-control class="flex h-9 cursor-pointer touch-none items-center">
    <hamur-slider-track class="relative block h-1 w-full rounded-full bg-line-strong">
      <hamur-slider-indicator class="block rounded-full bg-brand"></hamur-slider-indicator>
      <hamur-slider-thumb class="block size-4 rounded-full border border-line-strong bg-white shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand" aria-label="${escapeHtml(label)}"></hamur-slider-thumb>
    </hamur-slider-track>
  </hamur-slider-control>
</hamur-slider>`,
  )
}

export function Switch(props: FieldProps): string {
  const { id, label, value, half } = props
  return field(
    half,
    `<label class="flex h-9 cursor-pointer items-center justify-between gap-3 ${half ? "mt-[26px]" : ""}"><span class="${LABEL}">${escapeHtml(label)}</span>
  <hamur-switch class="block h-5 w-9 shrink-0 rounded-full bg-line-strong p-0.5 transition-colors data-checked:bg-brand" data-control="${id}" data-value="${value}" aria-label="${escapeHtml(label)}"${value === "true" ? " checked" : ""}>
    <hamur-switch-thumb class="block size-4 rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-4"></hamur-switch-thumb>
  </hamur-switch></label>`,
  )
}

const SWATCHES = [
  "#000000",
  "#1f2328",
  "#c2410c",
  "#b91c1c",
  "#15803d",
  "#1d4ed8",
  "#6d28d9",
  "#ffffff",
]

export function Color(props: FieldProps): string {
  const { id, label, value, half } = props
  const thumb = "block size-5 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.5)]"
  return field(
    half,
    `<span id="${id}-label" class="${LABEL}">${escapeHtml(label)}</span>
<hamur-color-picker class="mt-1.5 block" data-control="${id}" data-value="${value}" value="${value}" aria-labelledby="${id}-label">
  <hamur-color-picker-trigger><button type="button" class="control flex cursor-pointer items-center gap-2.5 px-2">
    <hamur-color-swatch style="--color:${value}" class="block size-5 shrink-0 rounded-md bg-(--color) ring-1 ring-black/15 ring-inset dark:ring-white/25"></hamur-color-swatch>
    <hamur-color-picker-value class="font-mono text-[13px]" placeholder="${value}"></hamur-color-picker-value>
  </button></hamur-color-picker-trigger>
  <hamur-color-picker-portal><hamur-color-picker-positioner class="z-50" side-offset="4">
    <hamur-color-picker-popup class="${POPUP} w-60 p-3">
      <hamur-color-picker-area class="relative block aspect-4/3 w-full cursor-crosshair rounded-lg bg-(image:--area-background)"><hamur-color-picker-area-thumb class="${thumb}"></hamur-color-picker-area-thumb></hamur-color-picker-area>
      <hamur-color-picker-channel-slider class="relative mt-3 block h-5 w-full cursor-pointer rounded-full bg-(image:--channel-gradient)" channel="hue"><hamur-color-picker-channel-slider-thumb class="${thumb}"></hamur-color-picker-channel-slider-thumb></hamur-color-picker-channel-slider>
      <hamur-color-picker-input class="mt-3 block"><input class="control mt-3 font-mono text-[13px]" aria-label="Hex color" /></hamur-color-picker-input>
      <hamur-color-swatch-picker class="mt-3 flex justify-between" aria-label="Presets">${SWATCHES.map((color) => `<hamur-color-swatch-picker-item class="block size-5 cursor-pointer rounded-md bg-(--color) ring-1 ring-black/15 ring-inset data-checked:outline-2 data-checked:outline-offset-2 data-checked:outline-brand dark:ring-white/25" value="${color}"></hamur-color-swatch-picker-item>`).join("")}</hamur-color-swatch-picker>
    </hamur-color-picker-popup>
  </hamur-color-picker-positioner></hamur-color-picker-portal>
</hamur-color-picker>`,
  )
}

export function Segments(props: {
  id: string
  label: string
  value: string
  options: readonly Option[]
}): string {
  const { id, label, value, options } = props
  return `<hamur-segment-group class="inline-flex h-9 rounded-lg border border-line-strong p-0.5" data-control="${id}" data-value="${value}" value="${value}" aria-label="${escapeHtml(label)}">${options
    .map(
      ([key, text]) =>
        `<hamur-segment-group-item class="grid cursor-pointer place-items-center rounded-md px-3 text-[13px] text-muted hover:text-heading data-checked:bg-band data-checked:font-medium data-checked:text-heading" value="${key}">${escapeHtml(text)}</hamur-segment-group-item>`,
    )
    .join("")}</hamur-segment-group>`
}

export function Section(title: string, body: string, open = false): string {
  return `<details class="group border-t border-line"${open ? " open" : ""}><summary class="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-medium text-heading [&::-webkit-details-marker]:hidden">${escapeHtml(title)}<span class="text-muted transition-transform group-open:rotate-180">${Icon({ name: "etiket:chevron", size: 14 })}</span></summary><div class="grid grid-cols-2 gap-x-3 gap-y-4 pb-5">${body}</div></details>`
}

/** Shows `body` while the control `id` has one of `values`; `current` is what it starts with. */
export function When(id: string, values: readonly string[], current: string, body: string): string {
  return `<div class="contents" data-when="${id}" data-values="${values.join(" ")}"${values.includes(current) ? "" : " hidden"}>${body}</div>`
}
