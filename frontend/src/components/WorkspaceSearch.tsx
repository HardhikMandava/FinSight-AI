import { useEffect, useRef, useState } from "react"
import { PERIODS_NEWEST_FIRST, type Period } from "../data/financialData"

export default function WorkspaceSearch({ period }: { period: Period }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  function open() {
    setQuery("")
    dialog.current?.showModal()
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector('[aria-modal="true"],dialog[open]')
      ) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [])
  const choices = [
    ...["overview", "analysis", "risks", "assistant", "documents"].map((p) => [
      p,
      "/" + p + "?year=" + period,
    ]),
    ...PERIODS_NEWEST_FIRST.map((y) => [y, "/analysis?year=" + y]),
    ...Object.entries({
      Revenue: "revenue",
      "Net margin": "margin",
      "Cash flow": "cashFlow",
      "Current ratio": "liquidity",
      Debt: "debt",
      "Earnings bridge": "bridge",
    }).map(([name, target]) => [
      name,
      "/analysis?year=" + period + "&focus=" + target,
    ]),
  ]
  const results = choices.filter(([name]) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="workspace-search">
      <button type="button" onClick={open}>
        Search workspace <kbd>⌘ / Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label="Search workspace">
        <label>
          Search workspace
          <input
            autoFocus
            placeholder="Metric, page, or fiscal year"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results.length) {
                dialog.current?.close()
                window.location.hash = results[0][1]
              }
            }}
          />
        </label>
        {results.map(([name, path]) => (
          <a
            key={name}
            href={"#" + path}
            onClick={() => dialog.current?.close()}
          >
            {name}
          </a>
        ))}
        {!results.length && <p>No matches</p>}
        <button type="button" onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </div>
  )
}
