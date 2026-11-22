import { useState } from "react"
import { financialData } from "../data/financialData"

const figures = [
  ["revenue", "Revenue"], ["income", "Net income"], ["assets", "Total assets"],
  ["totalLiabilities", "Total liabilities"], ["equity", "Shareholders’ equity"],
  ["cashFlow", "Operating cash flow"],
] as const
type Field = typeof figures[number][0]
export default function SampleReport() {
  const [field, setField] = useState<Field>("revenue")
  return <section className="sample-report surface">
    <header><h2>Northstar annual report</h2><p>FY2024 · Fictional sample · USD millions</p></header>
    <details><summary>Explore sample report</summary>
      <p>Choose a figure to locate its pre-mapped row on page 1.</p>
      <div className="report-spread">
        <div className="report-sheet"><h3>Annual financial report</h3><small>Selected statements · Page 1</small>
          <table><thead><tr><th>Line item</th><th>FY2024</th><th>FY2023</th></tr></thead><tbody>{figures.map(([key,label])=><tr key={key} className={field===key?"linked-figure":undefined}><th scope="row">{label}</th><td>{financialData.FY2024[key].toFixed(2)}</td><td>{financialData.FY2023[key].toFixed(2)}</td></tr>)}</tbody></table>
          <a className="statement-download" href={import.meta.env.BASE_URL+"reports/northstar-fy2024.pdf"} target="_blank" rel="noreferrer">Open original sample PDF ↗</a>
        </div>
        <div className="mapped-figures"><h3>Mapped figures</h3>{figures.map(([key,label])=><button key={key} type="button" aria-pressed={field===key} onClick={()=>setField(key)}>{label}<strong>${financialData.FY2024[key]}M</strong></button>)}</div>
      </div>
    </details>
  </section>
}
