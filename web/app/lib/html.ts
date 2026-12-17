const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"]/g, (char) => ESCAPES[char]!)
