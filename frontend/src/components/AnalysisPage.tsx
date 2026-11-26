import StatementTable from "./StatementTable"
import { groupKeys } from "../utils/groupKeys"
import FinancialBarChart from "./FinancialBarChart"
import Scenario from "./Scenario"
import ReturnDrivers from "./ReturnDrivers"
import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { cardEntrance, SPRING } from "../utils/motion"
import {
  type Period,
  PERIODS_NEWEST_FIRST,

  financialData,
  getPriorPeriod,
  COMPANY_NAME,
  CURRENCY_LABEL,
} from "../data/financialData"
import {
  calculateRevenueGrowth,
  calculateNetProfitMargin,
  calculateCurrentRatio,
  calculateDebtToEquity,
  calculateROA,
  calculateROE,
  calculateCashFlowGrowth,
  calculateNetIncomeGrowth,
  calculateMarginChange,
  METHODOLOGY_DISCLOSURES,
  type CalculationResult,
} from "../utils/financialCalculations"

type StatementTab = "income" | "balance" | "cashFlow"
type ChartMetric = "revenue" | "income" | "cashFlow"


interface AnalysisPageProps {
  focus: string
  chartMetric: ChartMetric
  setChartMetric: (metric: ChartMetric) => void
  onNavigate: (page: "overview" | "documents" | "analysis" | "risks" | "assistant") => void
  selectedPeriod: Period
  onPeriodChange: (period: Period) => void
}

function ArrowUpIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={13}
      viewBox="0 0 24 24"
      width={13}
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

function ArrowDownIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={13}
      viewBox="0 0 24 24"
      width={13}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={13}
      viewBox="0 0 24 24"
      width={13}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  )
}

export default function AnalysisPage({
  focus, chartMetric, setChartMetric,
  selectedPeriod,
  onPeriodChange,
}: AnalysisPageProps) {
  const [statementTab, setStatementTab] = useState<StatementTab>("income")
  useEffect(() => {
    if (!focus) return
    const tabs: Record<string, StatementTab> = { revenue: "income", margin: "income", cashFlow: "cashFlow", liquidity: "balance", debt: "balance" }
    if (tabs[focus]) setStatementTab(tabs[focus])
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(focus)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: "center" })
    })
    return () => cancelAnimationFrame(frame)
  }, [focus])
  const [preview, setPreview] = useState<Period>()
  const current = financialData[selectedPeriod]
  const priorPeriod = getPriorPeriod(selectedPeriod)
  const prior = priorPeriod ? financialData[priorPeriod] : undefined

  // Calculations for Selected Period
  const revGrowthResult = calculateRevenueGrowth(
    current.revenue,
    prior?.revenue,
  )
  const marginResult = calculateNetProfitMargin(current.income, current.revenue)
  const marginChangeResult = calculateMarginChange(
    current.margin,
    prior?.margin,
  )
  const currentRatioResult = calculateCurrentRatio(
    current.currentAssets,
    current.currentLiabilities,
  )
  const debtToEquityResult = calculateDebtToEquity(
    current.interestBearingDebt,
    current.equity,
  )
  const roaResult = calculateROA(current.income, current.assets, prior?.assets)
  const roeResult = calculateROE(current.income, current.equity, prior?.equity)
  const cfGrowthResult = calculateCashFlowGrowth(
    current.cashFlow,
    prior?.cashFlow,
  )
  const niGrowthResult = calculateNetIncomeGrowth(
    current.income,
    prior?.income,
  )

  return (
    <div className="analysis-page">
      {/* Header */}
      <header className="page-heading-row entrance entrance-1">
        <div>
          <div className="analysis-context-strip">
            <span className="context-company">{COMPANY_NAME}</span>
            <span className="context-sep">·</span>
            <span className="context-period">
              Selected: <strong>{selectedPeriod}</strong>
            </span>
            {priorPeriod && (
              <>
                <span className="context-sep">·</span>
                <span className="context-prior">Prior: {priorPeriod}</span>
              </>
            )}
            <span className="context-sep">·</span>
            <span className="context-units">Units: {CURRENCY_LABEL} ($M)</span>
          </div>
          <h1>Financial Analysis</h1>
          <p className="currency-notice">
            Executive financial workspace · Multi-year performance, ratios, and
            statement extracts
          </p>
        </div>
        <div className="heading-controls">
          <div
            aria-label="Reporting period"
            className="sliding-selector floating-pill-selector"
            onKeyDown={groupKeys} role="radiogroup"
          >
            {PERIODS_NEWEST_FIRST.map((p) => {
              const active = selectedPeriod === p
              return (
                <button
                  aria-checked={active} tabIndex={active ? 0 : -1}
                  className={`segment-button ${active ? "active" : ""}`}
                  key={p}
                  onClick={() => onPeriodChange(p)}
                  role="radio"
                  type="button"
                >
                  {active && (
                    <motion.span
                      layoutId="analysis-period-pill"
                      className="motion-pill-bg"
                      transition={SPRING}
                    />
                  )}
                  <span className="segment-label">{p}</span>
                </button>
              )
            })}
          </div>
          <span className="sample-badge">Sample dataset</span>
        </div>
      </header>
      <section className="analysis-trend">
        <FinancialBarChart metric={chartMetric} period={selectedPeriod} onMetric={setChartMetric} onPeriod={onPeriodChange} onPreview={setPreview} />
        <a className="statement-download" href={`#/risks?year=${selectedPeriod}&metric=${chartMetric}&focus=${chartMetric}`}>View related risk rule →</a>
      </section>
      <ReturnDrivers period={selectedPeriod} expanded={focus === "bridge"} />

      {/* Section 1: Key Ratios */}
      <section
        aria-labelledby="key-ratios-title"
        className="analysis-section entrance entrance-2"
      >
        <div className="section-header-row">
          <div>
            <h2 id="key-ratios-title">Key financial ratios</h2>
            <p className="section-subtitle">
              Calculated dynamically from the five-year dataset for{" "}
              {selectedPeriod}
              {priorPeriod ? ` vs ${priorPeriod}` : " (prior year unavailable)"}
              .
            </p>
          </div>
        </div>

        <div className="ratios-grid">
          {/* Revenue Growth - Growth (Amber) */}
          <RatioCard
            category="growth"
            categoryLabel="Growth"
            formula="(Current Rev − Prior Rev) / Prior Rev × 100"
            index={0}
            label="Revenue growth"
            period={selectedPeriod}
            result={revGrowthResult}
            subtext={
              prior
                ? `Revenue: $${current.revenue}M vs $${prior.revenue}M in ${priorPeriod}`
                : "Baseline observation (FY2019 unavailable)"
            }
            suffix="%"
            trend={
              revGrowthResult.status === "available"
                ? revGrowthResult.value >= 0
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />

          {/* Net Profit Margin - Profitability (Violet) */}
          <RatioCard
            category="profitability"
            categoryLabel="Profitability"
            formula="Net income / Revenue × 100"
            index={1}
            label="Net profit margin"
            period={selectedPeriod}
            result={marginResult}
            subtext={
              marginChangeResult.status === "available"
                ? `${marginChangeResult.value >= 0 ? "+" : "−"}${Math.abs(
                    marginChangeResult.value,
                  ).toFixed(1)} pp vs ${priorPeriod}`
                : "Prior period comparison unavailable"
            }
            suffix="%"
            trend={
              marginChangeResult.status === "available"
                ? marginChangeResult.value >= 0
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />

          {/* Return on Assets (ROA) - Profitability (Violet) */}
          <RatioCard
            category="profitability"
            categoryLabel="Profitability"
            formula="Net income / Average total assets × 100"
            index={2}
            label="Return on assets (ROA)"
            period={selectedPeriod}
            result={roaResult}
            subtext={
              prior
                ? `Avg assets: $${((prior.assets + current.assets) / 2).toFixed(
                    1,
                  )}M (${priorPeriod}–${selectedPeriod})`
                : "Opening assets (FY2019) unavailable"
            }
            suffix="%"
            trend="neutral"
          />

          {/* Return on Equity (ROE) - Profitability (Violet) */}
          <RatioCard
            category="profitability"
            categoryLabel="Profitability"
            formula="Net income / Average equity × 100"
            index={3}
            label="Return on equity (ROE)"
            period={selectedPeriod}
            result={roeResult}
            subtext={
              prior
                ? `Avg equity: $${((prior.equity + current.equity) / 2).toFixed(
                    1,
                  )}M (${priorPeriod}–${selectedPeriod})`
                : "Opening equity (FY2019) unavailable"
            }
            suffix="%"
            trend="neutral"
          />

          {/* Current Ratio - Liquidity (Cyan) */}
          <RatioCard
            category="liquidity"
            categoryLabel="Liquidity"
            formula="Current assets / Current liabilities"
            index={4}
            label="Current ratio"
            period={selectedPeriod}
            result={currentRatioResult}
            subtext={
              prior
                ? `Prior year: ${(
                    prior.currentAssets / prior.currentLiabilities
                  ).toFixed(2)}× in ${priorPeriod}`
                : "Prior year comparison unavailable"
            }
            suffix="×"
            trend={
              prior && currentRatioResult.status === "available"
                ? currentRatioResult.value >=
                  prior.currentAssets / prior.currentLiabilities
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />

          {/* Debt-to-Equity - Leverage (Rose) */}
          <RatioCard
            category="leverage"
            categoryLabel="Leverage"
            formula="Interest-bearing debt / Year-end equity"
            index={5}
            label="Debt-to-equity"
            period={selectedPeriod}
            result={debtToEquityResult}
            subtext={
              prior
                ? `Prior year: ${(
                    prior.interestBearingDebt / prior.equity
                  ).toFixed(2)}× in ${priorPeriod}`
                : `Year-end equity: $${current.equity}M`
            }
            suffix="×"
            trend="neutral"
          />

          {/* Net Income Growth - Growth / Profitability */}
          <RatioCard
            category="growth"
            categoryLabel="Growth"
            formula="(Current NI − Prior NI) / Prior NI × 100"
            index={6}
            label="Net income growth"
            period={selectedPeriod}
            result={niGrowthResult}
            subtext={
              prior
                ? `Net income: $${current.income}M vs $${prior.income}M in ${priorPeriod}`
                : "Prior year baseline unavailable"
            }
            suffix="%"
            trend={
              niGrowthResult.status === "available"
                ? niGrowthResult.value >= 0
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />



          {/* Operating Cash Flow Growth - Growth / Liquidity */}
          <RatioCard
            category="liquidity"
            categoryLabel="Cash flow"
            formula="(Current CF − Prior CF) / Prior CF × 100"
            index={7}
            label="Operating cash flow growth"
            period={selectedPeriod}
            result={cfGrowthResult}
            subtext={
              prior
                ? `Cash flow: $${current.cashFlow}M vs $${prior.cashFlow}M in ${priorPeriod}`
                : "Prior year baseline unavailable"
            }
            suffix="%"
            trend={
              cfGrowthResult.status === "available"
                ? cfGrowthResult.value >= 0
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />
          {/* Margin Change - Profitability */}
          <RatioCard
            category="profitability"
            categoryLabel="Profitability"
            formula="Current Net Margin − Prior Net Margin"
            index={8}
            label="Margin change"
            period={selectedPeriod}
            result={marginChangeResult}
            subtext={
              prior
                ? `${current.margin.toFixed(1)}% vs ${prior.margin.toFixed(1)}% in ${priorPeriod}`
                : "Prior year baseline unavailable"
            }
            suffix=" pp"
            trend={
              marginChangeResult.status === "available"
                ? marginChangeResult.value >= 0
                  ? "positive"
                  : "negative"
                : "neutral"
            }
          />
        </div>

        {/* Prototype Methodology Disclosure */}
        <div className="methodology-banner surface">
          <div className="methodology-header">
            <InfoIcon />
            <strong>Prototype calculation methodology</strong>
          </div>
          <p className="methodology-text">
            {METHODOLOGY_DISCLOSURES.roa} {METHODOLOGY_DISCLOSURES.comparisons}
          </p>
        </div>
      </section>

      <StatementTable selectedPeriod={selectedPeriod} preview={preview} focus={focus} statementTab={statementTab} setStatementTab={setStatementTab} />
      <Scenario key={selectedPeriod} period={selectedPeriod}/>
    </div>
  )
}

function RatioCard({
  category,
  categoryLabel,
  label,
  period: _period,
  result,
  subtext,
  suffix,
  formula,
  trend,
  index = 0,
}: {
  category: "profitability" | "liquidity" | "leverage" | "growth"
  categoryLabel: string
  label: string
  period: Period
  result: CalculationResult
  subtext: string
  suffix: string
  formula: string
  trend: "positive" | "negative" | "neutral"
  index?: number
}) {
  const isAvailable = result.status === "available"

  return (
    <motion.article
      aria-labelledby={`ratio-${label}`}
      className={`ratio-card surface ratio-card-${category}`}
      {...cardEntrance(index)}
      whileHover={{ y: -2, scale: 1.01 }}
    >
      <div className="ratio-header">
        <div className="ratio-header-top">
          <span className={`ratio-cat-badge badge-${category}`}>
            {categoryLabel}
          </span>
          <span className="formula-tag" title={formula}>
            {formula}
          </span>
        </div>
        <h3 id={`ratio-${label}`}>{label}</h3>
      </div>

      <div className="ratio-value-row">
        {isAvailable ? (
          <div className="ratio-primary-value tabular-nums">
            <strong>
              {suffix === "×"
                ? result.value.toFixed(2)
                : result.value.toFixed(1)}
            </strong>
            <span className="ratio-unit">{suffix}</span>
          </div>
        ) : (
          <div className="ratio-unavailable-badge">
            <span className="unavailable-pill">Not assessable</span>
          </div>
        )}

        {isAvailable && trend !== "neutral" && (
          <span className={`ratio-dir-badge ${trend}`}>
            {trend === "positive" ? <ArrowUpIcon /> : <ArrowDownIcon />}
            <span>{trend === "positive" ? "Favorable" : "Unfavorable"}</span>
          </span>
        )}
      </div>

      <p className="ratio-subtext">{isAvailable ? subtext : result.reason}</p>
    </motion.article>
  )
}
