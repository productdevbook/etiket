import { HELPERS, LINEAR, MATRIX, POSTAL } from "../lib/formats.ts"
import type { Format } from "../lib/formats.ts"
import { Color, NumberInput, Section, Select, Slider, Switch, Text, When } from "./ui.ts"
import type { OptionGroup } from "./ui.ts"

const grid = (body: string): string =>
  `<div class="grid grid-cols-2 gap-x-3 gap-y-4 pb-5">${body}</div>`

function grouped(formats: Format[]): OptionGroup[] {
  return [...new Set(formats.map((format) => format.group))].map((label) => ({
    label,
    options: formats
      .filter((format) => format.group === label)
      .map((format) => [format.value, format.label]),
  }))
}

const picker = (prefix: string, formats: Format[]): string =>
  grid(
    Select({
      id: `${prefix}-type`,
      label: "Format",
      value: formats[0]!.value,
      options: grouped(formats),
    }) +
      Text({ id: `${prefix}-data`, label: "Data", value: formats[0]!.sample, large: true }) +
      `<p id="${prefix}-hint" class="col-span-2 -mt-2 text-[13px] text-muted" hidden></p>`,
  )

const LEVELS = [
  ["L", "L (7%)"],
  ["M", "M (15%)"],
  ["Q", "Q (25%)"],
  ["H", "H (30%)"],
] as const

export function BarcodeControls(): string {
  const turnable = LINEAR.map((format) => format.value).filter((value) => !POSTAL.includes(value))
  return (
    picker("bc", LINEAR) +
    Section(
      "Appearance",
      NumberInput({
        id: "bc-height",
        label: "Height",
        value: "80",
        min: 20,
        max: 300,
        half: true,
      }) +
        NumberInput({
          id: "bc-barwidth",
          label: "Bar width",
          value: "2",
          min: 1,
          max: 6,
          half: true,
        }) +
        Color({ id: "bc-color", label: "Bars", value: "#000000", half: true }) +
        Color({ id: "bc-bg", label: "Background", value: "#ffffff", half: true }) +
        When(
          "bc-type",
          turnable,
          "code128",
          Select({
            id: "bc-rotation",
            label: "Rotation",
            value: "0",
            half: true,
            options: ["0", "90", "180", "270"].map((angle) => [angle, `${angle}°`] as const),
          }),
        ) +
        Switch({ id: "bc-text", label: "Show text", value: "false", half: true }),
      true,
    ) +
    Section(
      "Margins",
      NumberInput({ id: "bc-margin", label: "All sides", value: "10", min: 0, max: 50 }) +
        NumberInput({
          id: "bc-mt",
          label: "Top",
          value: "",
          min: 0,
          max: 50,
          placeholder: "auto",
          half: true,
        }) +
        NumberInput({
          id: "bc-mb",
          label: "Bottom",
          value: "",
          min: 0,
          max: 50,
          placeholder: "auto",
          half: true,
        }),
    )
  )
}

const fill = (
  id: string,
  label: string,
  solid: string,
  from: string,
  to: string,
  transparent: boolean,
): string => {
  const modes = [
    ["solid", "Solid"],
    ...(transparent ? [["transparent", "Transparent"] as const] : []),
    ["linear", "Linear gradient"],
    ["radial", "Radial gradient"],
  ] as const
  return (
    Select({ id: `${id}-mode`, label, value: "solid", options: modes }) +
    When(`${id}-mode`, ["solid"], "solid", Color({ id, label: `${label} color`, value: solid })) +
    When(
      `${id}-mode`,
      ["linear", "radial"],
      "solid",
      Color({ id: `${id}-from`, label: "From", value: from, half: true }) +
        Color({ id: `${id}-to`, label: "To", value: to, half: true }),
    ) +
    When(
      `${id}-mode`,
      ["linear"],
      "solid",
      NumberInput({ id: `${id}-angle`, label: "Angle", value: "45", min: 0, max: 360 }),
    )
  )
}

export function QRControls(): string {
  const standard = (body: string) => When("qr-variant", ["standard"], "standard", body)
  return (
    grid(
      Text({ id: "qr-data", label: "Data", value: "https://example.com", large: true }) +
        Select({
          id: "qr-variant",
          label: "Variant",
          value: "standard",
          half: true,
          options: [
            ["standard", "QR Code"],
            ["micro", "Micro QR"],
          ],
        }) +
        Select({
          id: "qr-ec",
          label: "Error correction",
          value: "M",
          half: true,
          options: LEVELS,
        }) +
        NumberInput({
          id: "qr-size",
          label: "Size",
          value: "300",
          min: 50,
          max: 1000,
          half: true,
        }) +
        NumberInput({ id: "qr-margin", label: "Margin", value: "4", min: 0, max: 10, half: true }),
    ) +
    standard(
      Section(
        "Dots",
        Select({
          id: "qr-dot",
          label: "Dot type",
          value: "square",
          half: true,
          options: [
            ["square", "Square"],
            ["rounded", "Rounded"],
            ["dots", "Dots"],
            ["diamond", "Diamond"],
            ["classy", "Classy"],
            ["classy-rounded", "Classy rounded"],
            ["extra-rounded", "Extra rounded"],
            ["vertical-line", "Vertical line"],
            ["horizontal-line", "Horizontal line"],
            ["small-square", "Small square"],
            ["tiny-square", "Tiny square"],
          ],
        }) +
          Select({
            id: "qr-shape",
            label: "Outline",
            value: "square",
            half: true,
            options: [
              ["square", "Square"],
              ["circle", "Circle"],
            ],
          }) +
          Slider({ id: "qr-dotsize", label: "Dot size", value: "1", min: 0.3, max: 1, step: 0.05 }),
        true,
      ) +
        Section(
          "Colors",
          fill("qr-fg", "Foreground", "#000000", "#ff6b6b", "#4ecdc4", false) +
            fill("qr-bg", "Background", "#ffffff", "#ffecd2", "#fcb69f", true),
          true,
        ) +
        Section(
          "Finder corners",
          Select({
            id: "qr-outer",
            label: "Outer shape",
            value: "",
            half: true,
            options: [
              ["", "Default"],
              ["square", "Square"],
              ["rounded", "Rounded"],
              ["dots", "Dots"],
              ["extra-rounded", "Extra rounded"],
              ["classy", "Classy"],
            ],
          }) +
            Select({
              id: "qr-inner",
              label: "Inner shape",
              value: "",
              half: true,
              options: [
                ["", "Default"],
                ["square", "Square"],
                ["dots", "Dots"],
                ["rounded", "Rounded"],
              ],
            }) +
            Color({ id: "qr-outer-color", label: "Outer color", value: "#000000", half: true }) +
            Color({ id: "qr-inner-color", label: "Inner color", value: "#000000", half: true }),
        ) +
        Section(
          "Logo",
          Select({
            id: "qr-logo",
            label: "Source",
            value: "none",
            options: [
              ["none", "None"],
              ["path", "SVG path"],
              ["url", "Image URL"],
            ],
          }) +
            When(
              "qr-logo",
              ["path"],
              "none",
              Text({ id: "qr-logo-path", label: "Path data", value: "M50 10 L90 90 L10 90 Z" }),
            ) +
            When(
              "qr-logo",
              ["url"],
              "none",
              Text({
                id: "qr-logo-url",
                label: "Image URL",
                value: "",
                placeholder: "data:image/png;base64,…",
              }),
            ) +
            When(
              "qr-logo",
              ["path", "url"],
              "none",
              Slider({
                id: "qr-logo-size",
                label: "Size",
                value: "0.3",
                min: 0.1,
                max: 0.5,
                step: 0.05,
                half: true,
              }) +
                NumberInput({
                  id: "qr-logo-margin",
                  label: "Margin",
                  value: "5",
                  min: 0,
                  max: 20,
                  half: true,
                }),
            ),
        ),
    )
  )
}

export function MatrixControls(): string {
  const when = (format: string, body: string) => When("m2d-type", [format], "datamatrix", body)
  const columns = (id: string, min: number, max: number) =>
    NumberInput({ id, label: "Columns", value: "", min, max, placeholder: "auto", half: true })
  const numbers = (from: number, to: number, prefix = "") =>
    Array.from({ length: to - from + 1 }, (_, index) => {
      const value = String(from + index)
      return [value, prefix + value] as const
    })
  const options = [
    when(
      "pdf417",
      Select({
        id: "pdf-ec",
        label: "Error correction",
        value: "2",
        half: true,
        options: numbers(0, 8),
      }) +
        columns("pdf-columns", 1, 30) +
        Switch({ id: "pdf-compact", label: "Compact", value: "false" }),
    ),
    when(
      "aztec",
      NumberInput({
        id: "az-ec",
        label: "Error correction %",
        value: "23",
        min: 5,
        max: 95,
        half: true,
      }) +
        NumberInput({
          id: "az-layers",
          label: "Layers",
          value: "",
          min: 1,
          max: 32,
          placeholder: "auto",
          half: true,
        }) +
        Switch({ id: "az-compact", label: "Compact", value: "false" }),
    ),
    when("micropdf417", columns("mpdf-columns", 1, 4)),
    when("codablockf", columns("cbf-columns", 4, 62)),
    when(
      "rmqr",
      Select({
        id: "rmqr-ec",
        label: "Error correction",
        value: "M",
        half: true,
        options: [
          ["M", "M"],
          ["H", "H"],
        ],
      }),
    ),
    when(
      "maxicode",
      Select({
        id: "maxi-mode",
        label: "Mode",
        value: "4",
        options: [
          ["4", "4 · Standard"],
          ["5", "5 · Full error correction"],
          ["6", "6 · Reader programming"],
        ],
      }),
    ),
    when(
      "hanxin",
      Select({
        id: "hanxin-ec",
        label: "Error correction",
        value: "2",
        half: true,
        options: numbers(1, 4, "L"),
      }),
    ),
    when(
      "jabcode",
      Select({
        id: "jab-colors",
        label: "Colors",
        value: "4",
        half: true,
        options: [
          ["4", "4 colors"],
          ["8", "8 colors"],
        ],
      }),
    ),
    when(
      "gs1composite",
      Select({
        id: "comp-linear",
        label: "Linear part",
        value: "databar-omni",
        options: [
          ["databar-omni", "DataBar Omnidirectional"],
          ["databar-truncated", "DataBar Truncated"],
          ["gs1-128", "GS1-128"],
          ["ean13", "EAN-13"],
          ["ean8", "EAN-8"],
          ["upca", "UPC-A"],
          ["upce", "UPC-E"],
        ],
      }),
    ),
    when(
      "mailmark",
      Select({
        id: "mailmark-type",
        label: "Type",
        value: "9",
        options: [
          ["7", "7 · 24 × 24"],
          ["9", "9 · 32 × 32"],
          ["29", "29 · 16 × 48"],
        ],
      }),
    ),
  ].join("")
  return (
    picker("m2d", MATRIX) +
    `<div class="grid grid-cols-2 gap-x-3 gap-y-4 pb-5 [&:not(:has(>:not([hidden])))]:hidden">${options}</div>` +
    Section(
      "Appearance",
      NumberInput({ id: "m2d-size", label: "Size", value: "300", min: 50, max: 800, half: true }) +
        NumberInput({
          id: "m2d-margin",
          label: "Margin",
          value: "4",
          min: 0,
          max: 10,
          half: true,
        }) +
        When(
          "m2d-type",
          MATRIX.map((format) => format.value).filter((value) => value !== "jabcode"),
          "datamatrix",
          Color({ id: "m2d-color", label: "Modules", value: "#000000", half: true }),
        ) +
        Color({ id: "m2d-bg", label: "Background", value: "#ffffff", half: true }),
      true,
    )
  )
}

export function HelperControls(): string {
  const fields = HELPERS.map((helper) =>
    When(
      "h-type",
      [helper.value],
      HELPERS[0]!.value,
      helper.fields
        .map(({ key, label, value = "", type, options, half }) => {
          const id = `h-${helper.value}-${key}`
          return options
            ? Select({ id, label, value, options, ...(half && { half }) })
            : Text({
                id,
                label,
                value,
                placeholder: value ? "" : "Optional",
                ...(type && { type }),
                ...(half && { half }),
              })
        })
        .join(""),
    ),
  ).join("")
  return grid(
    Select({
      id: "h-type",
      label: "What the code opens",
      value: HELPERS[0]!.value,
      options: HELPERS.map((helper) => [helper.value, helper.label] as const),
    }) + fields,
  )
}
