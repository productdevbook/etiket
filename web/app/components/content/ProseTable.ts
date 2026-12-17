export default function ProseTable({ children = "" }: { children?: string }): string {
  return `<div class="mt-4 overflow-x-auto" tabindex="0"><table class="w-full text-sm">${children}</table></div>`
}
