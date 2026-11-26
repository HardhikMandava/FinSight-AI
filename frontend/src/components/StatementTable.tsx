import { motion, AnimatePresence } from "motion/react"
import { SPRING, EASE_OUT, panelEntrance } from "../utils/motion"
import {
  financialData,
  PERIODS_CHRONOLOGICAL,
  PERIODS_NEWEST_FIRST,
  getPriorPeriod,
  type Period,
} from "../data/financialData"
import {
  calculateRevenueGrowth,
  calculateCashFlowGrowth,
} from "../utils/financialCalculations"
import { groupKeys } from "../utils/groupKeys"
type Tab = "cashFlow" | "income" | "balance"
const exportFields = {
  revenue: "Revenue",
  income: "Net income",
  cashFlow: "Operating cash flow",
  assets: "Total assets",
  currentAssets: "Current assets",
  currentLiabilities: "Current liabilities",
  totalLiabilities: "Total liabilities",
  equity: "Shareholders’ equity",
  interestBearingDebt: "Interest-bearing debt",
  margin: "Net margin",
} as const
const statementCsv = [
  ["Northstar Manufacturing (fictional)", "Unit", ...PERIODS_CHRONOLOGICAL],
  ...(Object.keys(exportFields) as Array<keyof typeof exportFields>).map((key) => [
    exportFields[key],
    key === "margin" ? "Percent" : "USD millions",
    ...PERIODS_CHRONOLOGICAL.map((year) =>
      Number(financialData[year][key].toFixed(2)),
    ),
  ]),
]
  .map((row) => row.join(","))
  .join("\r\n")

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={13}
      viewBox="0 0 24 24"
      width={13}
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

export default function StatementTable({
  selectedPeriod,
  preview,
  focus,
  statementTab,
  setStatementTab,
}: {
  selectedPeriod: Period
  preview?: Period
  focus: string
  statementTab: Tab
  setStatementTab: (tab: Tab) => void
}) {
  return (
    <motion.section
      aria-labelledby="statements-title"
      className="analysis-section"
      {...panelEntrance(0.14)}
    >
      <div className="section-header-row">
        <div>
          <h2 id="statements-title">Financial statement extracts</h2>
          <a
            className="statement-download"
            href={
              "data:text/csv;charset=utf-8," + encodeURIComponent(statementCsv)
            }
            download="Northstar-FY2020-FY2024.csv"
          >
            Download five-year CSV ↓
          </a>
          <p className="section-subtitle">
            Partial extracts · Figures in USD millions · Desktop columns ordered
            newest first
          </p>
        </div>

        <div
          aria-label="Statement selection"
          className="sliding-selector floating-pill-selector"
          onKeyDown={groupKeys}
          role="tablist"
        >
          {(
            [
              ["income", "Income statement", "tab-income"],
              ["balance", "Balance sheet", "tab-balance"],
              ["cashFlow", "Cash flow", "tab-cashFlow"],
            ] as const
          ).map(([tabKey, tabLabel, tabClass]) => {
            const active = statementTab === tabKey
            return (
              <button
                key={tabKey}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                className={`segment-button ${tabClass} ${active ? "active" : ""}`}
                onClick={() => setStatementTab(tabKey)}
                role="tab"
                aria-controls="statement-panel"
                type="button"
              >
                {active && (
                  <motion.span
                    layoutId="statement-tab-pill"
                    className="motion-pill-bg"
                    transition={SPRING}
                  />
                )}
                <span className="segment-label">{tabLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Scrollable Table Container */}
      <div
        id="statement-panel"
        role="tabpanel"
        aria-label={statementTab + " statement"}
        className="table-wrapper surface"
      >
        <div className="table-scroll-container">
          <table className="financial-table">
            <caption className="sr-only">
              {statementTab === "income"
                ? "Income Statement Partial Extract (FY2020–FY2024)"
                : statementTab === "balance"
                  ? "Balance Sheet Partial Extract (FY2020–FY2024)"
                  : "Cash Flow Partial Extract (FY2020–FY2024)"}
            </caption>
            <thead>
              <tr>
                <th scope="col">Line Item</th>
                {PERIODS_NEWEST_FIRST.map((p) => (
                  <th
                    className={`text-right ${
                      p === (preview ?? selectedPeriod)
                        ? "selected-col-head"
                        : ""
                    }`}
                    key={p}
                    scope="col"
                  >
                    {p}
                    {p === selectedPeriod && (
                      <span className="col-selected-badge">Selected</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <AnimatePresence mode="wait">
              <motion.tbody
                key={statementTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
              >
              {statementTab === "income" && (
                <>
                  <tr
                    id="revenue"
                    tabIndex={-1}
                    className={
                      focus === "revenue" ? "linked-figure" : undefined
                    }
                  >
                    <th scope="row">Revenue ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].revenue.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Net Income ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].income.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr
                    id="margin"
                    tabIndex={-1}
                    className={
                      focus === "margin"
                        ? "subtotal-row linked-figure"
                        : "subtotal-row"
                    }
                  >
                    <th scope="row">Net Profit Margin (%)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        {financialData[p].margin.toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">YoY Revenue Growth (%)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => {
                      const prev = getPriorPeriod(p)
                      if (!prev) {
                        return (
                          <td
                            className={`text-right tabular-nums muted ${
                              p === (preview ?? selectedPeriod)
                                ? "selected-col-cell"
                                : ""
                            }`}
                            key={p}
                          >
                            —
                          </td>
                        )
                      }
                      const g = calculateRevenueGrowth(
                        financialData[p].revenue,
                        financialData[prev].revenue,
                      )
                      return (
                        <td
                          className={`text-right tabular-nums ${
                            g.status === "available" && g.value >= 0
                              ? "positive"
                              : "negative"
                          } ${
                            p === (preview ?? selectedPeriod)
                              ? "selected-col-cell"
                              : ""
                          }`}
                          key={p}
                        >
                          {g.status === "available"
                            ? `${g.value >= 0 ? "+" : ""}${g.value.toFixed(1)}%`
                            : "—"}
                        </td>
                      )
                    })}
                  </tr>
                </>
              )}

              {statementTab === "balance" && (
                <>
                  <tr
                    id="liquidity"
                    tabIndex={-1}
                    className={
                      focus === "liquidity" ? "linked-figure" : undefined
                    }
                  >
                    <th scope="row">Current Assets ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].currentAssets.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr className="subtotal-row">
                    <th scope="row">Total Assets ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].assets.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr
                    className={
                      focus === "liquidity" ? "linked-figure" : undefined
                    }
                  >
                    <th scope="row">Current Liabilities ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].currentLiabilities.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Total Liabilities ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].totalLiabilities.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Shareholders' Equity ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].equity.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr
                    id="debt"
                    tabIndex={-1}
                    className={focus === "debt" ? "linked-figure" : undefined}
                  >
                    <th scope="row">Interest-Bearing Debt ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].interestBearingDebt.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr className="verification-row">
                    <th scope="row">
                      <span className="verify-pill">
                        <CheckIcon /> Balance Check: Assets = Liab + Equity
                      </span>
                    </th>
                    {PERIODS_NEWEST_FIRST.map((p) => {
                      const sum =
                        financialData[p].totalLiabilities +
                        financialData[p].equity
                      const matches = sum === financialData[p].assets
                      return (
                        <td
                          className={`text-right tabular-nums verification-cell ${
                            p === (preview ?? selectedPeriod)
                              ? "selected-col-cell"
                              : ""
                          }`}
                          key={p}
                        >
                          {matches
                            ? `$${sum.toFixed(2)} (Balanced)`
                            : "Discrepancy"}
                        </td>
                      )
                    })}
                  </tr>
                </>
              )}

              {statementTab === "cashFlow" && (
                <>
                  <tr
                    id="cashFlow"
                    tabIndex={-1}
                    className={
                      focus === "cashFlow" ? "linked-figure" : undefined
                    }
                  >
                    <th scope="row">Operating Cash Flow ($M)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => (
                      <td
                        className={`text-right tabular-nums ${
                          p === (preview ?? selectedPeriod)
                            ? "selected-col-cell"
                            : ""
                        }`}
                        key={p}
                      >
                        ${financialData[p].cashFlow.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">YoY Cash Flow Growth (%)</th>
                    {PERIODS_NEWEST_FIRST.map((p) => {
                      const prev = getPriorPeriod(p)
                      if (!prev) {
                        return (
                          <td
                            className={`text-right tabular-nums muted ${
                              p === (preview ?? selectedPeriod)
                                ? "selected-col-cell"
                                : ""
                            }`}
                            key={p}
                          >
                            —
                          </td>
                        )
                      }
                      const g = calculateCashFlowGrowth(
                        financialData[p].cashFlow,
                        financialData[prev].cashFlow,
                      )
                      return (
                        <td
                          className={`text-right tabular-nums ${
                            g.status === "available" && g.value >= 0
                              ? "positive"
                              : "negative"
                          } ${
                            p === (preview ?? selectedPeriod)
                              ? "selected-col-cell"
                              : ""
                          }`}
                          key={p}
                        >
                          {g.status === "available"
                            ? `${g.value >= 0 ? "+" : ""}${g.value.toFixed(1)}%`
                            : "—"}
                        </td>
                      )
                    })}
                  </tr>
                  <tr className="subtotal-row">
                    <th scope="row">Operating Cash Flow to Net Income</th>
                    {PERIODS_NEWEST_FIRST.map((p) => {
                      const ratio =
                        financialData[p].cashFlow / financialData[p].income
                      return (
                        <td
                          className={`text-right tabular-nums ${
                            p === (preview ?? selectedPeriod)
                              ? "selected-col-cell"
                              : ""
                          }`}
                          key={p}
                        >
                          {ratio.toFixed(2)}×
                        </td>
                      )
                    })}
                  </tr>
                </>
              )}
              </motion.tbody>
            </AnimatePresence>
          </table>
        </div>
        <div className="table-caption-footer">
          <small>
            Note: Demonstration data represents partial line-item extracts for
            prototype evaluation. No expenses or investing/financing activities
            are inferred.
          </small>
        </div>
      </div>
    </motion.section>
  )
}
