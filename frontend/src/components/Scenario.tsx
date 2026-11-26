import { useState } from "react"
import { financialData, type Period } from "../data/financialData"
import { evaluateRisks } from "../utils/riskEvaluation"

export default function Scenario({ period }: { period: Period }) {
  const base = financialData[period]
  const [growth, setGrowth] = useState(0)
  const [points, setPoints] = useState(0)
  const revenue = base.revenue * (1 + growth / 100)
  const margin = base.margin + points
  const income = (revenue * margin) / 100
  const flags = evaluateRisks(period).rules.filter(
    (r) => r.status === "triggered",
  )
  return (
    <details className="scenario surface">
      <summary>Model a revenue and margin scenario</summary>
      <div className="brief">
        <h2>Northstar scenario brief · {period}</h2>
        <p>Fictional baseline · USD millions</p>
        <label>
          Revenue change {growth}%{" "}
          <input
            type="range"
            min="-30"
            max="30"
            value={growth}
            onChange={(e) => setGrowth(+e.target.value)}
          />
        </label>
        <label>
          Net margin change {points} percentage points{" "}
          <input
            type="range"
            min="-10"
            max="10"
            step=".5"
            value={points}
            onChange={(e) => setPoints(+e.target.value)}
          />
        </label>
        <table>
          <thead>
            <tr>
              {["Measure", "Historical", "Scenario", "Change"].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["Revenue ($M)", base.revenue, revenue],
              ["Net margin (%)", base.margin, margin],
              ["Net income ($M)", base.income, income],
            ].map(([name, a, b]) => (
              <tr key={name}>
                <th>{name}</th>
                {[Number(a), Number(b), Number(b) - Number(a)].map((v, i) => (
                  <td key={i}>{v.toFixed(2)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Scenario net income equals projected revenue multiplied by projected
          margin. Balance-sheet and cash-flow projections are unavailable.
        </p>
        <h3>Historical risk flags</h3>
        <p>{flags.map((r) => r.title).join(" · ") || "None triggered"}</p>
        <button onClick={() => window.print()}>Print brief / Save PDF</button>
      </div>
    </details>
  )
}
