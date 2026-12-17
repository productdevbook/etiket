export interface Format {
  value: string
  label: string
  group: string
  sample: string
  docs: string
  hint?: string
}

type Row = [value: string, label: string, sample: string, docs: string, hint?: string]

const group = (name: string, rows: Row[]): Format[] =>
  rows.map(([value, label, sample, docs, hint]) => ({
    value,
    label,
    group: name,
    sample,
    docs,
    ...(hint && { hint }),
  }))

export const LINEAR: Format[] = [
  ...group("Standard", [
    ["code128", "Code 128", "Hello World", "/barcodes/code128"],
    ["code39", "Code 39", "HELLO", "/barcodes/code39"],
    ["code39ext", "Code 39 Extended", "Hello!", "/barcodes/code39"],
    ["code93", "Code 93", "HELLO", "/barcodes/code93"],
    ["code93ext", "Code 93 Extended", "Hello!", "/barcodes/code93"],
    ["code11", "Code 11", "0123456789", "/barcodes/code11"],
  ]),
  ...group("Retail", [
    ["ean13", "EAN-13", "5901234123457", "/barcodes/ean"],
    ["ean8", "EAN-8", "96385074", "/barcodes/ean"],
    ["ean5", "EAN-5", "52495", "/barcodes/ean"],
    ["ean2", "EAN-2", "53", "/barcodes/ean"],
    ["upca", "UPC-A", "012345678905", "/barcodes/upc"],
    ["upce", "UPC-E", "01234565", "/barcodes/upc"],
  ]),
  ...group("Publishing", [
    ["isbn", "ISBN", "978-0-306-40615-7", "/barcodes/isbn"],
    ["issn", "ISSN", "0317-8471", "/barcodes/isbn"],
    ["ismn", "ISMN", "M-2306-7118-7", "/barcodes/isbn"],
  ]),
  ...group("Industrial", [
    ["itf", "ITF", "1234567890", "/barcodes/itf"],
    ["itf14", "ITF-14", "1234567890123", "/barcodes/itf"],
    ["codabar", "Codabar", "A12345B", "/barcodes/codabar"],
    ["msi", "MSI Plessey", "1234567", "/barcodes/msi"],
    ["plessey", "Plessey", "01234567", "/barcodes/plessey"],
    ["industrial2of5", "Industrial 2 of 5", "1234567890", "/barcodes/code2of5"],
    ["iata2of5", "IATA 2 of 5", "1234567890", "/barcodes/code2of5"],
    ["matrix2of5", "Matrix 2 of 5", "1234567890", "/barcodes/code2of5"],
    ["coop2of5", "COOP 2 of 5", "1234567890", "/barcodes/code2of5"],
    ["datalogic2of5", "Datalogic 2 of 5", "1234567890", "/barcodes/code2of5"],
  ]),
  ...group("GS1", [
    ["gs1-128", "GS1-128", "(01)12345678901231", "/barcodes/gs1-128"],
    ["ean14", "EAN-14", "1234567890123", "/barcodes/gs1-shipping"],
    ["sscc18", "SSCC-18", "10614141192837465", "/barcodes/gs1-shipping"],
    ["gs1-databar", "GS1 DataBar", "0123456789012", "/barcodes/gs1-databar"],
    ["gs1-databar-truncated", "GS1 DataBar Truncated", "0123456789012", "/barcodes/gs1-databar"],
    ["gs1-databar-limited", "GS1 DataBar Limited", "0123456789012", "/barcodes/gs1-databar"],
    ["gs1-databar-expanded", "GS1 DataBar Expanded", "(01)12345678901231", "/barcodes/gs1-databar"],
  ]),
  ...group("Postal", [
    ["postnet", "POSTNET", "12345", "/postal/postnet-planet"],
    ["planet", "PLANET", "12345678901", "/postal/postnet-planet"],
    ["rm4scc", "RM4SCC (Royal Mail)", "SW1A1AA", "/postal/rm4scc"],
    ["kix", "KIX (Netherlands)", "1234AB", "/postal/kix"],
    [
      "auspost",
      "Australia Post",
      "12345678",
      "/postal/auspost",
      "Eight digit DPID, sent with FCC 11",
    ],
    ["jppost", "Japan Post", "1234567", "/postal/japan-post"],
    ["imb", "Intelligent Mail (USPS)", "01234567890123456789", "/postal/imb"],
    ["identcode", "Identcode", "563102430313", "/barcodes/deutsche-post"],
    ["leitcode", "Leitcode", "21348075016401", "/barcodes/deutsche-post"],
  ]),
  ...group("Healthcare", [
    ["pharmacode", "Pharmacode", "1234", "/barcodes/pharmacode"],
    ["pharmacode2", "Pharmacode two-track", "1234", "/barcodes/pharmacode"],
    ["code32", "Code 32 (Italy)", "12345678", "/barcodes/pharma-national"],
    ["pzn", "PZN-7 (Germany)", "123456", "/barcodes/pharma-national"],
    ["pzn8", "PZN-8 (Germany)", "1234567", "/barcodes/pharma-national"],
    [
      "hibc-primary",
      "HIBC Primary",
      "A123:PROD001:1",
      "/barcodes/hibc",
      "LIC:product:unit of measure",
    ],
    ["hibc-secondary", "HIBC Secondary", "260101:LOT123", "/barcodes/hibc", "Expiry:lot"],
    [
      "hibc-concatenated",
      "HIBC Concatenated",
      "A123:PROD001:260101:LOT1",
      "/barcodes/hibc",
      "LIC:product:expiry:lot",
    ],
    [
      "isbt-din",
      "ISBT 128 Donation",
      "US:01234:26:001234",
      "/barcodes/isbt128",
      "Country:facility:year:donation",
    ],
    ["isbt-component", "ISBT 128 Component", "E0791", "/barcodes/isbt128"],
    ["isbt-expiry", "ISBT 128 Expiry", "260101", "/barcodes/isbt128"],
    ["isbt-bloodgroup", "ISBT 128 Blood Group", "51", "/barcodes/isbt128"],
  ]),
]

export const POSTAL = [
  "postnet",
  "planet",
  "rm4scc",
  "kix",
  "auspost",
  "jppost",
  "imb",
  "pharmacode2",
]

export const MATRIX: Format[] = [
  ...group("Standard", [
    ["datamatrix", "Data Matrix", "Hello World", "/2d-codes/datamatrix"],
    ["gs1datamatrix", "GS1 Data Matrix", "(01)12345678901231", "/2d-codes/datamatrix"],
    ["pdf417", "PDF417", "Hello World", "/2d-codes/pdf417"],
    ["aztec", "Aztec", "Hello World", "/2d-codes/aztec"],
  ]),
  ...group("Compact", [
    ["micropdf417", "MicroPDF417", "Hello", "/2d-codes/micropdf417"],
    ["rmqr", "rMQR", "HELLO", "/qr-code/rmqr"],
    ["aztecrune", "Aztec Rune", "42", "/2d-codes/aztec", "A number from 0 to 255"],
  ]),
  ...group("Specialised", [
    ["maxicode", "MaxiCode", "Hello MaxiCode", "/2d-codes/maxicode"],
    ["dotcode", "DotCode", "HELLO", "/2d-codes/dotcode"],
    ["hanxin", "Han Xin", "Hello", "/2d-codes/hanxin"],
    ["jabcode", "JAB Code (color)", "Hello", "/2d-codes/jabcode"],
    [
      "mailmark",
      "Royal Mail Mailmark",
      "JGB 012100123456789AB19XY1A 0                ",
      "/2d-codes/mailmark",
    ],
  ]),
  ...group("Stacked", [
    ["codablockf", "Codablock F", "HELLO WORLD", "/2d-codes/codablock-f"],
    ["code16k", "Code 16K", "HELLO", "/2d-codes/code16k"],
    [
      "gs1composite",
      "GS1 Composite",
      "(01)09521234543213|(17)260101(10)LOT42",
      "/barcodes/gs1-composite",
      "Linear data|2D data",
    ],
    ["gs1databarStacked", "GS1 DataBar Stacked", "2001234567890", "/barcodes/gs1-databar"],
    ["gs1databarStackedOmni", "GS1 DataBar Stacked Omni", "2001234567890", "/barcodes/gs1-databar"],
    [
      "gs1databarExpandedStacked",
      "GS1 DataBar Expanded Stacked",
      "(01)90012345678908(3103)001750",
      "/barcodes/gs1-databar",
    ],
  ]),
]

export interface HelperField {
  key: string
  label: string
  value?: string
  type?: "text" | "number" | "datetime-local"
  options?: Array<[value: string, label: string]>
  half?: boolean
}

export interface Helper {
  value: string
  label: string
  fields: HelperField[]
}

export const HELPERS: Helper[] = [
  {
    value: "wifi",
    label: "Wi-Fi network",
    fields: [
      { key: "ssid", label: "Network name", value: "MyNetwork" },
      { key: "password", label: "Password", value: "secret123" },
      {
        key: "encryption",
        label: "Security",
        value: "WPA",
        options: [
          ["WPA", "WPA/WPA2"],
          ["WEP", "WEP"],
          ["nopass", "None"],
        ],
      },
    ],
  },
  {
    value: "url",
    label: "Web link",
    fields: [{ key: "url", label: "URL", value: "https://github.com" }],
  },
  {
    value: "email",
    label: "Email",
    fields: [{ key: "address", label: "Address", value: "hello@example.com" }],
  },
  {
    value: "sms",
    label: "SMS",
    fields: [
      { key: "number", label: "Number", value: "+1234567890" },
      { key: "body", label: "Message", value: "Hello!" },
    ],
  },
  {
    value: "phone",
    label: "Phone call",
    fields: [{ key: "number", label: "Number", value: "+1234567890" }],
  },
  {
    value: "geo",
    label: "Location",
    fields: [
      { key: "lat", label: "Latitude", value: "37.7749", type: "number", half: true },
      { key: "lng", label: "Longitude", value: "-122.4194", type: "number", half: true },
    ],
  },
  {
    value: "vcard",
    label: "Contact (vCard)",
    fields: [
      { key: "firstName", label: "First name", value: "John", half: true },
      { key: "lastName", label: "Last name", value: "Doe", half: true },
      { key: "phone", label: "Phone", value: "+1234567890" },
      { key: "email", label: "Email", value: "john@example.com" },
      { key: "org", label: "Company", half: true },
      { key: "title", label: "Job title", half: true },
      { key: "url", label: "Website" },
    ],
  },
  {
    value: "mecard",
    label: "Contact (MeCard)",
    fields: [
      { key: "name", label: "Name", value: "Doe,John" },
      { key: "phone", label: "Phone", value: "+1234567890" },
      { key: "email", label: "Email", value: "john@example.com" },
    ],
  },
  {
    value: "event",
    label: "Calendar event",
    fields: [
      { key: "title", label: "Title", value: "Team Meeting" },
      { key: "start", label: "Starts", value: "2026-04-01T10:00", type: "datetime-local" },
      { key: "end", label: "Ends", value: "2026-04-01T11:00", type: "datetime-local" },
      { key: "location", label: "Location" },
    ],
  },
  {
    value: "swissQR",
    label: "Swiss QR bill",
    fields: [
      { key: "iban", label: "IBAN", value: "CH9300762011623852957" },
      { key: "name", label: "Creditor", value: "Max Muster" },
      { key: "postalCode", label: "Postal code", value: "8001", half: true },
      { key: "city", label: "City", value: "Zurich", half: true },
      { key: "country", label: "Country", value: "CH" },
      { key: "amount", label: "Amount", value: "100.00", type: "number", half: true },
      {
        key: "currency",
        label: "Currency",
        value: "CHF",
        options: [
          ["CHF", "CHF"],
          ["EUR", "EUR"],
        ],
        half: true,
      },
    ],
  },
  {
    value: "gs1DigitalLink",
    label: "GS1 Digital Link",
    fields: [
      { key: "gtin", label: "GTIN", value: "09506000134376" },
      { key: "batch", label: "Batch", value: "ABC123", half: true },
      { key: "serial", label: "Serial", value: "12345", half: true },
    ],
  },
]

const FORMAT_LINKS = new Map<string, string>([
  ["/qr-code", "/#qr"],
  ["/qr-code/styling", "/#qr"],
  ["/getting-started/helpers", "/#helpers"],
])
for (const [tab, formats] of [
  ["barcode", LINEAR],
  ["2d", MATRIX],
] as const)
  for (const { docs, value } of formats)
    if (!FORMAT_LINKS.has(docs)) FORMAT_LINKS.set(docs, `/#${tab}/${value}`)

export const playgroundLink = (docsPath: string): string | undefined => FORMAT_LINKS.get(docsPath)
