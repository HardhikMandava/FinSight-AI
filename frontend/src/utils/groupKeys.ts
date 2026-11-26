import type { KeyboardEvent } from "react"
export function groupKeys(event: KeyboardEvent<HTMLElement>) {
  if (!["Home", "End", "ArrowLeft", "ArrowRight"].includes(event.key)) return
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      "button:not(:disabled)",
    ),
  )
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (index < 0) return
  event.preventDefault()
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? buttons.length - 1
        : (index + (event.key === "ArrowLeft" ? -1 : 1) + buttons.length) %
          buttons.length
  buttons[next].focus()
  buttons[next].click()
}
