import * as etiket from "../../../src/index.ts"
import { HELPERS, POSTAL } from "../lib/formats.ts"

type Values = (id: string) => string
type Options = Record<string, unknown>

export class Nested {
  constructor(
    readonly fn: string,
    readonly args: unknown[],
  ) {}
}

export interface Call {
  fn: string
  args: unknown[]
}

export interface Drawing {
  name: string
  svg: Call
  png?: Call
  note?: string
}

/** What the library draws with when an option is left out. */
const BARCODE_DEFAULTS: Options = {
  type: "code128",
  height: 80,
  barWidth: 2,
  moduleSize: 2,
  color: "#000000",
  background: "#ffffff",
  margin: 10,
  rotation: 0,
  showText: false,
}
const POSTAL_DEFAULTS: Options = { ...BARCODE_DEFAULTS, type: "postnet", height: 40 }
const QR_DEFAULTS: Options = {
  margin: 4,
  ecLevel: "M",
  shape: "square",
  dotType: "square",
  dotSize: 1,
  color: "#000000",
  background: "#ffffff",
}
const MATRIX_DEFAULTS: Options = { color: "#000000", background: "#ffffff", compact: false }

function pick(options: Options, defaults: Options = {}): Options {
  return Object.fromEntries(
    Object.entries(options).filter(
      ([key, value]) => value !== undefined && value !== defaults[key],
    ),
  )
}

const call = (fn: string, ...args: unknown[]): Call => ({
  fn,
  args: args.filter(
    (arg, index) =>
      !(index === args.length - 1 && isPlain(arg) && Object.keys(arg as object).length === 0),
  ),
})

const isPlain = (value: unknown): value is Options =>
  typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Nested)

const number = (text: string): number | undefined => (text === "" ? undefined : Number(text))

function healthcare(type: string, data: string): Nested | undefined {
  const parts = data.split(":")
  switch (type) {
    case "hibc-primary":
      return new Nested("encodeHIBCPrimary", [
        parts[0],
        parts[1],
        ...(parts[2] ? [Number(parts[2])] : []),
      ])
    case "hibc-secondary":
      return new Nested("encodeHIBCSecondary", parts.slice(0, 2))
    case "hibc-concatenated":
      return new Nested("encodeHIBCConcatenated", [
        parts[0],
        parts[1],
        pick({ expiry: parts[2], lot: parts[3] }),
      ])
    case "isbt-din":
      return new Nested("encodeISBT128DIN", parts.slice(0, 4))
    case "isbt-component":
      return new Nested("encodeISBT128Component", [data])
    case "isbt-expiry":
      return new Nested("encodeISBT128Expiry", [data])
    case "isbt-bloodgroup":
      return new Nested("encodeISBT128BloodGroup", [data])
  }
  return undefined
}

function barcode(value: Values): Drawing {
  const format = value("bc-type")
  const nested = healthcare(format, value("bc-data"))
  const data = nested ?? value("bc-data")
  const type = nested ? "code128" : format
  const postal = POSTAL.includes(type)
  const fn = postal ? "postal" : "barcode"
  const defaults = postal ? POSTAL_DEFAULTS : BARCODE_DEFAULTS
  const shared = {
    type,
    height: number(value("bc-height")),
    color: value("bc-color"),
    background: value("bc-bg"),
    margin: number(value("bc-margin")),
  }
  const width = number(value("bc-barwidth"))
  const top = number(value("bc-mt"))
  const bottom = number(value("bc-mb"))
  const rotation = postal ? 0 : Number(value("bc-rotation"))
  const showText = value("bc-text") === "true"
  const flat = top !== undefined || bottom !== undefined || rotation !== 0 || showText
  return {
    name: format,
    svg: call(
      fn,
      data,
      pick(
        { ...shared, barWidth: width, marginTop: top, marginBottom: bottom, rotation, showText },
        defaults,
      ),
    ),
    png: call(`${fn}PNG`, data, pick({ ...shared, moduleSize: width }, defaults)),
    ...(flat && { note: "Text, rotation and separate margins are drawn in SVG only." }),
  }
}

function paint(value: Values, id: string): unknown {
  const mode = value(`${id}-mode`)
  if (mode === "solid") return value(id)
  if (mode === "transparent") return mode
  return {
    type: mode,
    ...(mode === "linear" && { rotation: number(value(`${id}-angle`)) ?? 0 }),
    stops: [
      { offset: 0, color: value(`${id}-from`) },
      { offset: 1, color: value(`${id}-to`) },
    ],
  }
}

function qr(value: Values): Drawing {
  const data = value("qr-data")
  const size = number(value("qr-size")) ?? 300
  const margin = number(value("qr-margin"))
  const ecLevel = value("qr-ec")
  const moduleSize = Math.max(2, Math.round(size / 30))
  if (value("qr-variant") === "micro")
    return {
      name: "microqr",
      svg: call("microqr", data, pick({ size, margin, ecLevel })),
      png: call("microqrPNG", data, pick({ moduleSize, margin, ecLevel })),
    }
  const outerColor = value("qr-outer-color")
  const innerColor = value("qr-inner-color")
  const corner = pick(
    {
      outerShape: value("qr-outer") || undefined,
      innerShape: value("qr-inner") || undefined,
      outerColor,
      innerColor,
    },
    { outerColor: "#000000", innerColor: "#000000" },
  )
  const corners = Object.keys(corner).length
    ? { topLeft: corner, topRight: corner, bottomLeft: corner }
    : undefined
  const source = value("qr-logo")
  const mark = source === "path" ? value("qr-logo-path") : value("qr-logo-url")
  const logo =
    source !== "none" && mark
      ? {
          [source === "path" ? "path" : "imageUrl"]: mark,
          size: Number(value("qr-logo-size")),
          margin: number(value("qr-logo-margin")) ?? 0,
        }
      : undefined
  const color = paint(value, "qr-fg")
  const background = paint(value, "qr-bg")
  const style = pick(
    {
      shape: value("qr-shape"),
      dotType: value("qr-dot"),
      dotSize: Number(value("qr-dotsize")),
      corners,
      logo,
    },
    QR_DEFAULTS,
  )
  const solid = (fill: unknown) =>
    typeof fill === "string" && fill !== "transparent" ? fill : undefined
  const styled = Object.keys(style).length > 0 || !solid(color) || !solid(background)
  return {
    name: "qrcode",
    svg: call(
      "qrcode",
      data,
      pick({ size, margin, ecLevel, color, background, ...style }, QR_DEFAULTS),
    ),
    png: call(
      "qrcodePNG",
      data,
      pick(
        { moduleSize, margin, ecLevel, color: solid(color), background: solid(background) },
        QR_DEFAULTS,
      ),
    ),
    ...(styled && {
      note: "PNG draws plain square modules. Dot styles, gradients and logos are SVG only.",
    }),
  }
}

function matrix(value: Values): Drawing {
  const fn = value("m2d-type")
  const text = value("m2d-data")
  const data =
    fn === "gs1composite"
      ? [value("comp-linear"), text]
      : [fn === "aztecrune" ? Number(text) : text]
  const size = number(value("m2d-size")) ?? 300
  const margin = number(value("m2d-margin"))
  const colors = {
    ...(fn !== "jabcode" && { color: value("m2d-color") }),
    background: value("m2d-bg"),
  }
  const own: Record<string, () => Options> = {
    pdf417: () => ({
      ecLevel: Number(value("pdf-ec")),
      columns: number(value("pdf-columns")),
      compact: value("pdf-compact") === "true",
    }),
    aztec: () => ({
      ecPercent: number(value("az-ec")),
      layers: number(value("az-layers")),
      compact: value("az-compact") === "true" || undefined,
    }),
    micropdf417: () => ({ columns: number(value("mpdf-columns")) }),
    codablockf: () => ({ columns: number(value("cbf-columns")) }),
    rmqr: () => ({ ecLevel: value("rmqr-ec") }),
    maxicode: () => ({ mode: Number(value("maxi-mode")) }),
    hanxin: () => ({ ecLevel: Number(value("hanxin-ec")) }),
    jabcode: () => ({ colors: Number(value("jab-colors")) }),
    mailmark: () => ({ type: Number(value("mailmark-type")) }),
  }
  const options = { margin, ...colors, ...own[fn]?.() }
  const width = fn === "pdf417" ? { width: size } : { size }
  return {
    name: fn,
    svg: call(fn, ...data, pick({ ...width, ...options }, MATRIX_DEFAULTS)),
    png: call(
      `${fn}PNG`,
      ...data,
      pick({ moduleSize: Math.max(2, Math.round(size / 30)), ...options }, MATRIX_DEFAULTS),
    ),
  }
}

function helper(value: Values): Drawing {
  const { value: fn, fields } = HELPERS.find((entry) => entry.value === value("h-type"))!
  const data = Object.fromEntries(
    fields.map(({ key, type }) => {
      const text = value(`h-${fn}-${key}`)
      return [key, type === "number" ? number(text) : text || undefined]
    }),
  )
  const args = (): unknown[] => {
    switch (fn) {
      case "wifi":
        return [data.ssid ?? "", data.password ?? "", { encryption: data.encryption }]
      case "sms":
        return [data.number ?? "", ...(data.body ? [data.body] : [])]
      case "geo":
        return [data.lat ?? 0, data.lng ?? 0]
      case "swissQR": {
        const {
          iban = "",
          amount,
          currency,
          name = "",
          postalCode = "",
          city = "",
          country = "",
        } = data
        return [pick({ iban, creditor: { name, postalCode, city, country }, amount, currency })]
      }
      case "url":
      case "email":
      case "phone":
        return [Object.values(data)[0] ?? ""]
      default:
        return [pick({ ...data, [fields[0]!.key]: data[fields[0]!.key] ?? "" })]
    }
  }
  return { name: fn, svg: { fn, args: args() } }
}

export const DRAWINGS: Record<string, (value: Values) => Drawing> = {
  barcode,
  qr,
  "2d": matrix,
  helpers: helper,
}

export function run({ fn, args }: Call | Nested): unknown {
  const library = etiket as unknown as Record<string, (...args: unknown[]) => unknown>
  return library[fn]!(...args.map((arg) => (arg instanceof Nested ? run(arg) : arg)))
}

function print(value: unknown, depth = 0): string {
  if (value instanceof Nested)
    return `${value.fn}(${value.args.map((arg) => print(arg)).join(", ")})`
  if (typeof value !== "object" || value === null) return JSON.stringify(value)
  const list = Array.isArray(value)
  const entries = list
    ? value.map((entry) => print(entry, depth + 1))
    : Object.entries(value).map(([key, entry]) => `${key}: ${print(entry, depth + 1)}`)
  const line = list ? `[${entries.join(", ")}]` : `{ ${entries.join(", ")} }`
  if (line.length + depth * 2 <= 56 && !line.includes("\n")) return line
  const pad = "  ".repeat(depth + 1)
  return `${list ? "[" : "{"}\n${entries.map((entry) => `${pad}${entry},\n`).join("")}${"  ".repeat(depth)}${list ? "]" : "}"}`
}

export function source({ fn, args }: Call, result: "svg" | "png"): string {
  const names = [fn, ...args.filter((arg) => arg instanceof Nested).map((arg) => arg.fn)]
  return `import { ${names.join(", ")} } from "etiket"\n\nconst ${result} = ${fn}(${args.map((arg) => print(arg)).join(", ")})`
}
