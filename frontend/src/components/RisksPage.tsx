import { groupKeys } from "../utils/groupKeys"
import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { cardEntrance, EASE_OUT, SPRING } from "../utils/motion"
import {
  type Period,
  PERIODS_NEWEST_FIRST,
  COMPANY_NAME,
  CURRENCY_LABEL,
} from "../data/financialData"
import {
  evaluateRisks,
  type RiskRule,
  type RuleStatus,
} from "../utils/riskEvaluation"

interface RisksPageProps {
  metric: "income" | "cashFlow" | "revenue"
  focus: string
  onNavigate: (page: "overview" | "documents" | "analysis" | "risks" | "assistant") => void
  selectedPeriod: Period
  onPeriodChange: (period: Period) => void
}

type FilterOption = "all" | "triggered" | "not_triggered" | "not_assessable"

interface StatusLabel {
  label: string
  className: string
}

function ArrowLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={14}
      viewBox="0 0 24 24"
      width={14}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function AlertTriangleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={16}
      viewBox="0 0 24 24"
      width={16}
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={16}
      viewBox="0 0 24 24"
      width={16}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function HelpCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={16}
      viewBox="0 0 24 24"
      width={16}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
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

export default function RisksPage({
  metric, focus, onNavigate,
  selectedPeriod,
  onPeriodChange,
}: RisksPageProps) {
  const [filter, setFilter] = useState<FilterOption>("all")

  // Dynamically evaluate rules from shared 5-year data for selected period
  const evaluation = evaluateRisks(selectedPeriod)
  const { rules, summary } = evaluation

  const activeMetric = focus === "income" || focus === "cashFlow" || focus === "revenue" ? focus : metric
  const related = {income:"declining-margin",cashFlow:"declining-cash-flow",revenue:"declining-revenue"}[activeMetric]
  const filteredRules = rules.filter((rule) => {
    if (filter === "all") return true
    return rule.status === filter
  })

  return (
    <div className="risks-page">
      {/* Header */}
      <header className="page-heading-row entrance entrance-1">
        <div>
          <button
            className="button text-back-btn"
            onClick={() => onNavigate("analysis")}
            type="button"
          >
            <ArrowLeftIcon />
            <span>Financial analysis</span>
          </button>
          <h1>Risk Indicators</h1>
          <p className="risks-subtitle">
            Demonstration screening rules applied to {COMPANY_NAME} dataset.
          </p>
          <p className="risks-scope-note">
            Screening flags are informational indicators, not audited risk
            findings or investment recommendations. No overall health score is
            assigned.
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
                      layoutId="risks-period-pill"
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

      <section
        aria-labelledby="summary-strip-title"
        className="risks-summary-strip"
      >
        <h2 className="sr-only" id="summary-strip-title">
          Risk Rule Evaluation Summary
        </h2>
        <motion.div className="summary-pill surface pill-triggered" {...cardEntrance(0)} whileHover={{ y: -2, scale: 1.01 }}>
          <div className="summary-icon">
            <AlertTriangleIcon />
          </div>
          <div className="summary-content">
            <span className="summary-label">Triggered flags</span>
            <strong className="summary-count tabular-nums">
              {summary.triggered}
            </strong>
          </div>
        </motion.div>

        <motion.div className="summary-pill surface pill-not-triggered" {...cardEntrance(1)} whileHover={{ y: -2, scale: 1.01 }}>
          <div className="summary-icon">
            <CheckCircleIcon />
          </div>
          <div className="summary-content">
            <span className="summary-label">Not triggered</span>
            <strong className="summary-count tabular-nums">
              {summary.notTriggered}
            </strong>
          </div>
        </motion.div>

        <motion.div className="summary-pill surface pill-not-assessable" {...cardEntrance(2)} whileHover={{ y: -2, scale: 1.01 }}>
          <div className="summary-icon">
            <HelpCircleIcon />
          </div>
          <div className="summary-content">
            <span className="summary-label">Not assessable</span>
            <strong className="summary-count tabular-nums">
              {summary.notAssessable}
            </strong>
          </div>
        </motion.div>
      </section>

      {/* Filter Tabs */}
      <nav
        aria-label="Risk rule filter tabs"
        className="filter-tabs-row"
      >
        <div className="sliding-selector floating-pill-selector" onKeyDown={groupKeys} role="group">
          {(
            [
              ["all", `All (${summary.total})`],
              ["triggered", `Triggered (${summary.triggered})`],
              ["not_triggered", `Not triggered (${summary.notTriggered})`],
              ["not_assessable", `Not assessable (${summary.notAssessable})`],
            ] as const
          ).map(([key, labelText]) => {
            const active = filter === key
            return (
              <button
                key={key}
                aria-pressed={active}
                tabIndex={active ? 0 : -1}
                className={`segment-button ${active ? "active" : ""}`}
                onClick={() => setFilter(key)}
                type="button"
              >
                {active && (
                  <motion.span
                    layoutId="risks-filter-pill"
                    className="motion-pill-bg"
                    transition={SPRING}
                  />
                )}
                <span className="segment-label">{labelText}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Rules List */}
      <main
        aria-label="Evaluated Risk Rules"
        className="rules-list"
      >
        <AnimatePresence mode="popLayout">
          {filteredRules.length === 0 ? (
            <motion.div
              key="empty-rules"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="empty-rules surface"
            >
              <p>
                No screening rules match the selected filter for {selectedPeriod}.
              </p>
            </motion.div>
          ) : (
            [...filteredRules]
              .sort((a, b) => Number(b.id === related) - Number(a.id === related))
              .map((rule, index) => (
                <RiskCard
                  key={rule.id}
                  rule={rule}
                  index={index}
                  related={!!focus && rule.id === related}
                />
              ))
          )}
        </AnimatePresence>
      </main>

      {/* Methodology and Scope Disclosure */}
      <footer className="methodology-section surface entrance entrance-4">
        <div className="methodology-header">
          <InfoIcon />
          <h3>Rule Evaluation Methodology & Prototype Constraints</h3>
        </div>
        <p className="methodology-text">
          FinSight AI evaluates seven project-defined demonstration rules using
          reported statement figures from the shared {CURRENCY_LABEL} dataset.
          Rules with year-over-year conditions compare the selected period with
          its immediately preceding year. For FY2020, comparisons cannot be
          computed because FY2019 baseline figures are not supplied, so
          comparative rules are designated as not assessable rather than
          assumed.
        </p>
        <p className="methodology-text">
          Screening flags identify specific mathematical conditions (such as
          declining margins, negative cash flow, or debt expansion). In
          particular, increasing debt alone does not establish financial
          distress. These indicators do not constitute an official credit
          rating, risk audit, or investment opinion. The project-defined
          demonstration thresholds are not universal standards.
        </p>
        <div className="methodology-footer-action">
          <button
            className="button button-primary"
            onClick={() => onNavigate("analysis")}
            type="button"
          >
            <span>View Full Financial Analysis</span>
          </button>
        </div>
      </footer>
    </div>
  )
}

function RiskCard({ rule, related, index = 0 }: { rule: RiskRule; related: boolean; index?: number }) {
  const statusLabels: Record<RuleStatus, StatusLabel> = {
    triggered: { label: "Triggered", className: "badge-triggered" },
    not_triggered: {
      label: "Not Triggered",
      className: "badge-not-triggered",
    },
    not_assessable: {
      label: "Not Assessable",
      className: "badge-not-assessable",
    },
  }

  const { label, className } = statusLabels[rule.status]
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.34, delay: index * 0.04, ease: EASE_OUT }}
      aria-labelledby={`rule-title-${rule.id}`}
      className={`rule-card surface card-${rule.status}`}
    >
      {related && <strong>Rule for the selected metric</strong>}
      <div className="rule-card-header">
        <div className="rule-title-group">
          <h3 id={`rule-title-${rule.id}`}>{rule.title}</h3>
          <span
            className={`severity-tag severity-${rule.severity.toLowerCase()}`}
          >
            {rule.severity}
          </span>
        </div>
        <span className={`status-badge ${className}`}>{label}</span>
      </div>

      <details className="rule-evidence" open={related || undefined}>
        <summary>Review evidence</summary>
        <div className="rule-condition">
          <strong>Condition:</strong>
          <span>{rule.condition}</span>
        </div>

        <div className="rule-supporting">
          <strong>Supporting figures:</strong>
          <span className="tabular-nums">{rule.supportingValues}</span>
        </div>

        <p className="rule-explanation">{rule.explanation}</p>
        <a className="statement-download" href={`#/analysis?year=${rule.period}&focus=${rule.id.includes("cash-flow") ? "cashFlow" : rule.id.includes("ratio") ? "liquidity" : rule.id.includes("debt") ? "debt" : rule.id.includes("revenue") ? "revenue" : "margin"}`}>View supporting figures</a>
      </details>
    </motion.article>
  )
}
