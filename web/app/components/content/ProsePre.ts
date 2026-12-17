import { ICONS } from "../../lib/icons.ts"

interface Props {
  language?: string
  children?: string
}

export default function ProsePre({ language = "", children = "" }: Props): string {
  return `<figure class="relative mt-4 overflow-hidden rounded-xl border border-line bg-band"><pre tabindex="0" data-language="${language}">${children}</pre><button type="button" class="button absolute top-2 right-2 h-7 bg-canvas px-2" data-copy aria-label="Copy code">${ICONS.copy}</button></figure>`
}
