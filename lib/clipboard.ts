/** Copies text, also on plain-HTTP sites where navigator.clipboard is missing. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return
  } catch {
    // Not available or not allowed: fall back to the older copy command.
  }

  const previousFocus = document.activeElement
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.readOnly = true
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.append(textarea)
  textarea.select()
  const copied = document.execCommand("copy")
  textarea.remove()
  if (previousFocus instanceof HTMLElement) {
    previousFocus.focus({ preventScroll: true })
  }

  if (!copied) throw new Error("Could not copy to the clipboard.")
}
