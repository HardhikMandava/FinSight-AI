import {
  financialData,
  getPriorPeriod,
  type Period,
} from "../data/financialData"
import { calculateROE } from "../utils/financialCalculations"

const dollars = (value: number) => "$" + Number(value.toFixed(2)) + "M"

export default function ReturnDrivers({ period, expanded }: { period: Period; expanded: boolean }) {
  const previousYear = getPriorPeriod(period)
  const current = financialData[period]
  if (!previousYear)
    return (
      <p className="driver-note">
        DuPont analysis and the earnings bridge start in FY2021, the first year
        with opening balances and a prior income statement.
      </p>
    )
  const prior = financialData[previousYear]
  const assets = (current.assets + prior.assets) / 2
  const equity = (current.equity + prior.equity) / 2
  const roe = calculateROE(current.income, current.equity, prior.equity)
  if (roe.status !== "available") return <p>{roe.reason}</p>
  const revenueEffect = ((current.revenue - prior.revenue) * prior.margin) / 100
  const subtotal = prior.income + revenueEffect
  const steps = [
    { name: previousYear + " net income", start: 0, end: prior.income },
    { name: "Revenue effect", start: prior.income, end: subtotal },
    { name: "Margin effect", start: subtotal, end: current.income },
    { name: period + " net income", start: 0, end: current.income },
  ]
  const maximum = Math.max(subtotal, prior.income, current.income)
  return (
    <details open={expanded} className="drivers surface">
      <summary>
        <span>What drove returns?</span>
        <strong>{roe.value.toFixed(1)}% ROE</strong>
      </summary>
      <div className="driver-body">
        <h3>DuPont decomposition</h3>
        <div className="driver-factors">
          {[
            [
              "Net margin",
              current.margin.toFixed(1) + "%",
              dollars(current.income) + " ÷ " + dollars(current.revenue),
            ],
            [
              "Asset turnover",
              (current.revenue / assets).toFixed(2) + "×",
              dollars(current.revenue) + " ÷ " + dollars(assets),
            ],
            [
              "Equity multiplier",
              (assets / equity).toFixed(2) + "×",
              dollars(assets) + " ÷ " + dollars(equity),
            ],
          ].map(([name, value, calculation]) => (
            <div key={name}>
              <span>{name}</span>
              <strong>{value}</strong>
              <small>{calculation}</small>
            </div>
          ))}
        </div>
        <p>
          Multiply the three factors to obtain ROE. Assets and equity use
          average opening and closing balances. Displayed factors are rounded.
        </p>
        <h3 id="bridge" tabIndex={-1}>Net income bridge</h3>
        <p>
          The revenue effect holds the prior margin constant. The margin effect
          applies the change in margin to current revenue.
        </p>
        {steps.map(({ name, start, end }) => (
          <div className="bridge-step" key={name}>
            <span>{name}</span>
            <div className="bridge-track" aria-hidden="true">
              <i
                style={{
                  left: (Math.min(start, end) / maximum) * 100 + "%",
                  width: (Math.abs(end - start) / maximum) * 100 + "%",
                  background: end < start ? "var(--negative)" : "var(--accent)",
                }}
              />
            </div>
            <b>
              {end < start ? "−" : start && end > start ? "+" : ""}
              {dollars(Math.abs(end - start))}
            </b>
          </div>
        ))}
      </div>
    </details>
  )
}
