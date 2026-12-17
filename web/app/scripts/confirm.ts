const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>()

/** Copies `text` and says so on the button for a moment. */
export async function confirm(button: HTMLElement, text: string): Promise<void> {
  let copied = true
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    copied = false
  }
  if (!timers.has(button)) button.dataset.label = button.innerHTML
  clearTimeout(timers.get(button))
  button.style.minWidth = `${button.offsetWidth}px`
  button.textContent = copied ? "Copied" : "Copy failed"
  timers.set(
    button,
    setTimeout(() => {
      timers.delete(button)
      button.innerHTML = button.dataset.label!
      button.style.minWidth = ""
    }, 1500),
  )
}
