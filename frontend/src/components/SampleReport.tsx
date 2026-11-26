import { useState } from "react"
import { financialData } from "../data/financialData"

const figures = [
  ["revenue", "Revenue"],
  ["income", "Net income"],
  ["assets", "Total assets"],
  ["totalLiabilities", "Total liabilities"],
  ["equity", "Shareholders’ equity"],
  ["cashFlow", "Operating cash flow"],
] as const
type Field = typeof figures[number][0]
export default function SampleReport() {
  const [field, setField] = useState<Field>("revenue")
  return (
    <section className="sample-report surface">
      <header>
        <h2>Northstar annual report</h2>
        <p>FY2024 · Fictional sample · USD millions</p>
      </header>
      <details open>
        <summary>Explore sample report</summary>
        <p>Choose a figure to locate its pre-mapped row on page 1.</p>
        <div className="report-spread">
          <div className="report-sheet">
            <h3>Annual financial report</h3>
            <small>Selected statements · Page 1</small>
            <div className="pdf-page">
              <img
                src={
                  import.meta.env.BASE_URL +
                  "reports/northstar-fy2024-page1.png"
                }
                alt="Page one of the FY2024 Northstar annual report"
              />
              <span
                style={{
                  top:
                    ((197 + 48 * figures.findIndex(([key]) => key === field)) /
                      792) *
                      100 +
                    "%",
                }}
              />
            </div>
            <p role="status">
              {figures.find(([key]) => key === field)?.[1]} selected · Page 1 ·
              FY2024 ${financialData.FY2024[field]}M · FY2023 $
              {financialData.FY2023[field]}M
            </p>
            <a
              className="statement-download"
              href={import.meta.env.BASE_URL + "reports/northstar-fy2024.pdf"}
              target="_blank"
              rel="noreferrer"
            >
              Open original sample PDF ↗
            </a>
          </div>
          <div className="mapped-figures">
            <h3>Mapped figures</h3>
            {figures.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={field === key}
                onClick={() => setField(key)}
              >
                {label}
                <strong>${financialData.FY2024[key]}M</strong>
              </button>
            ))}
          </div>
        </div>
      </details>
    </section>
  )
}
