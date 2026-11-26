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
  const viewSwitchId = useId()
  const metricSwitchId = useId()
  const prior = getPriorPeriod(period)
  const years = trend
    ? PERIODS_CHRONOLOGICAL
    : prior
      ? [period, prior]
      : [period]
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
        </div>
      </div>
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
              onFocus={() => onPreview?.(year)} onBlur={() => onPreview?.()}
              onMouseEnter={() => onPreview?.(year)} onMouseLeave={() => onPreview?.()} onClick={() => onPeriod(year)}>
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
      {!trend && !prior && <p>FY2020 is the first available year.</p>}
    </motion.section>
  )
}
