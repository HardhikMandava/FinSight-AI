import { useId, useState } from "react"
import { motion } from "motion/react"
import { EASE_OUT, SPRING, panelEntrance } from "../utils/motion"
import { revealChartWhenVisible } from "../utils/chartMotion"
import {
  financialData,
  getPriorPeriod,
  PERIODS_CHRONOLOGICAL,
  type Period,
} from "../data/financialData"

export type ChartMetric = "revenue" | "income" | "cashFlow"
const labels = {
  revenue: "Revenue",
  income: "Net income",
  cashFlow: "Operating cash flow",
}
type Props = {
  metric: ChartMetric
  period: Period
  onMetric: (metric: ChartMetric) => void
  onPeriod: (year: Period) => void
  onPreview?: (year?: Period) => void
}

export default function FinancialBarChart({
  metric,
  period,
  onMetric,
  onPeriod,
  onPreview,
}: Props) {
  const [trend, setTrend] = useState(false)
  const [focusedYear, setFocusedYear] = useState<Period | undefined>(undefined)
  const [showTable, setShowTable] = useState(false)
  const viewSwitchId = useId()
  const metricSwitchId = useId()
  const prior = getPriorPeriod(period)
  const years = trend
    ? PERIODS_CHRONOLOGICAL
    : prior
      ? [period, prior]
      : [period]
  const activeYear = focusedYear ?? period
  const activeVal = financialData[activeYear][metric]
  const activePrior = getPriorPeriod(activeYear)
  const activePriorVal = activePrior ? financialData[activePrior][metric] : undefined
  const activeDelta = activePriorVal ? ((activeVal - activePriorVal) / activePriorVal) * 100 : undefined
  const max = Math.max(...years.map((year) => financialData[year][metric]))
  const order = 10 ** Math.floor(Math.log10(max / 4))
  const step =
    ([1, 2, 2.5, 5, 10].find((n) => n * order >= max / 4) ?? 10) * order
  const ceiling = Math.ceil(max / step) * step
  return (
    <motion.section className="perf-panel surface" {...panelEntrance(0.1)}>
      <div className="panel-header">
        <div>
          <h2>Financial performance</h2>
          <p>{labels[metric]} · USD millions</p>
        </div>
        <div className="chart-header-actions">
          <div className="chart-switch" role="group" aria-label="Chart view">
            {["Year comparison", "5-year trend"].map((label, i) => {
              const active = trend === Boolean(i)
              return (
                <button
                  type="button"
                  key={label}
                  aria-pressed={active}
                  onClick={() => setTrend(Boolean(i))}
                >
                  {active && (
                    <motion.span
                      layoutId={`chart-view-pill-${viewSwitchId}`}
                      className="chart-switch-pill"
                      transition={SPRING}
                    />
                  )}
                  <span className="chart-switch-label">{label}</span>
                </button>
              )
            })}
          </div>
          <div
            className="chart-switch"
            role="group"
            aria-label="Performance metric"
          >
            {(Object.keys(labels) as ChartMetric[]).map((key) => {
              const active = metric === key
              return (
                <button
                  type="button"
                  key={key}
                  aria-pressed={active}
                  onClick={() => onMetric(key)}
                >
                  {active && (
                    <motion.span
                      layoutId={`chart-metric-pill-${metricSwitchId}`}
                      className="chart-switch-pill"
                      transition={SPRING}
                    />
                  )}
                  <span className="chart-switch-label">
                    {key === "cashFlow" ? "Cash flow" : labels[key]}
                  </span>
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="chart-table-toggle"
            aria-pressed={showTable}
            onClick={() => setShowTable((prev) => !prev)}
          >
            {showTable ? "Chart view" : "Data table"}
          </button>
        </div>
      </div>
      <div className="chart-live-readout" aria-live="polite">
        <span className="chart-readout-year">{activeYear}</span>
        <strong className="tabular-nums">${activeVal}M</strong>
        <span className="chart-readout-delta">
          {activeDelta !== undefined
            ? `${activeDelta >= 0 ? "+" : ""}${activeDelta.toFixed(1)}% vs ${activePrior}`
            : "Baseline period"}
        </span>
      </div>
      {showTable ? (
        <div className="chart-table-wrap">
          <table className="chart-data-table">
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">{labels[metric]} ($M)</th>
                <th scope="col">YoY change</th>
              </tr>
            </thead>
            <tbody>
              {years.map((year) => {
                const p = getPriorPeriod(year)
                const val = financialData[year][metric]
                const prevVal = p ? financialData[p][metric] : undefined
                const delta = prevVal ? ((val - prevVal) / prevVal) * 100 : undefined
                return (
                  <tr key={year} className={year === period ? "is-selected" : undefined}>
                    <td>
                      <button type="button" className="table-period-btn" onClick={() => onPeriod(year)}>
                        {year}
                      </button>
                    </td>
                    <td className="tabular-nums">${val}M</td>
                    <td className="tabular-nums">
                      {delta !== undefined ? `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%` : "—"}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
      <div ref={revealChartWhenVisible} className="financial-bars" aria-label="Select a reporting year">
        <div className="financial-grid" aria-hidden="true">
          {Array.from({ length: Math.round(ceiling / step) + 1 }, (_, i) => (
            <span key={i} style={{ bottom: (100 * i * step) / ceiling + "%" }}><small>{Number((i * step).toFixed(2))}</small></span>
          ))}
        </div>
        {years.map((year, index) => {
          const targetHeight = (financialData[year][metric] / ceiling) * 100 + "%"
          return (
            <button key={year} type="button" aria-pressed={year === period}
              aria-label={`${year} ${labels[metric]}: $${financialData[year][metric]}M`}
              onFocus={() => { setFocusedYear(year); onPreview?.(year) }} onBlur={() => { setFocusedYear(undefined); onPreview?.() }}
              onMouseEnter={() => { setFocusedYear(year); onPreview?.(year) }} onMouseLeave={() => { setFocusedYear(undefined); onPreview?.() }} onClick={() => onPeriod(year)}>
              <span className="bar-track">
                <motion.i
                  initial={{ height: "0%" }}
                  animate={{ height: targetHeight }}
                  transition={{ duration: 0.55, delay: index * 0.05, ease: EASE_OUT }}
                  style={{
                    background: "var(--cat-" + { income:"profit",cashFlow:"cashflow",revenue:"revenue" }[metric] + ")"
                  }}
                >
                  <b>${financialData[year][metric]}M</b>
                </motion.i>
              </span>
              <span>{year}</span>
            </button>
          )
        })}
      </div>
      )}
      {!trend && !prior && <p>FY2020 is the first available year.</p>}
    </motion.section>
  )
}
