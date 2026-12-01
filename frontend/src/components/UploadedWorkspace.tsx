import MetricTile from "./MetricTile"
import { revealChartWhenVisible } from "../utils/chartMotion"
import { useMemo, useState } from "react"
import type { ReportPage } from "../lib/pdfReport"

type View = "overview" | "analysis" | "risks" | "assistant"
const priority = [
  /^(?:(?:total|net|service) )?(?:revenue|sales)$/i,
  /^net (?:income|profit|loss)$/i,
  /^total assets$/i,
  /^operating cash flow$/i,
  /^gross profit$/i,
]
function numberOf(raw: string | undefined) {
  if (!raw || !/\d/.test(raw)) return undefined
  const n = Number(raw.replace(/[,\s$£€¥%×()]/g, "").replace("−", "-"))
  return Number.isFinite(n) ? (/\(/.test(raw) ? -Math.abs(n) : n) : undefined
}
function periodRank(label: string) {
  return (
    Number(label.match(/(?:19|20)\d{2}/)?.[0] ?? 0) * 10 +
    Number(label.match(/[QH]([1-4])/i)?.[1] ?? 0)
  )
}

function displayParts(raw: string, units: string, label: string) {
  const value = numberOf(raw)
  const explicitUnit = raw.match(/[%×]/)?.[0]
  const monetary =
    !explicitUnit &&
    !/ratio|margin|per share|shares outstanding|employees|headcount|growth|yield/i.test(
      label,
    )
  const unit = shortUnit(units)
  const currency =
    raw.match(/[$£€¥]/)?.[0] ??
    (monetary
      ? ({
          USD: "$",
          EUR: "€",
          GBP: "£",
          CAD: "CA$",
          euros: "€",
          pounds: "£",
          dollars: "$",
        } as Record<string, string>)[unit.split(" ")[0]]
      : "")
  const scale = monetary
    ? ({
        thousands: "K",
        millions: "M",
        billions: "B",
      } as Record<string, string>)[unit.split(" ")[1]]
    : ""
  return {
    value: value ?? raw,
    prefix: value === undefined ? "" : currency,
    suffix: value === undefined ? "" : (explicitUnit ?? scale),
    digits: Math.min(20, raw.match(/\.(\d+)/)?.[1].length ?? 0),
  }
}

export function getReportPeriods(pages: ReportPage[]) {
  const rows = pages.flatMap((page) => page.rows)
  return Array.from(
    new Set(rows.flatMap((row) => row.values.map((v) => v.period))),
  ).sort((a, b) => periodRank(b) - periodRank(a))
}

export default function UploadedWorkspace({
  name,
  pages,
  view,
  period: controlledPeriod,
  onPeriodChange,
  selectedMeasure: controlledMeasure,
  onSelectMeasure,
  onAnalysis,
}: {
  name: string
  pages: ReportPage[]
  view: View
  period?: string
  onPeriodChange?: (period: string) => void
  selectedMeasure?: number
  onSelectMeasure?: (index: number) => void
  onAnalysis: () => void
}) {
  const rows = useMemo(
    () =>
      pages.flatMap((page) =>
        page.rows.map((row) => ({
          ...row,
          page: page.page,
          units: page.unitNotes.join(" · "),
        })),
      ),
    [pages],
  )
  const periods = useMemo(() => getReportPeriods(pages), [pages])
  const [localPeriod, setLocalPeriod] = useState(periods[0] ?? "")
  const period =
    controlledPeriod && periods.includes(controlledPeriod)
      ? controlledPeriod
      : (periods[0] ?? localPeriod)
  const setPeriod = (next: string) => {
    setLocalPeriod(next)
    onPeriodChange?.(next)
  }
  const [localSelected, setLocalSelected] = useState(0)
  const rawSelected = controlledMeasure ?? localSelected
  const selected = rows.length > 0 ? Math.min(Math.max(0, rawSelected), rows.length - 1) : 0
  const setSelected = (index: number) => {
    setLocalSelected(index)
    onSelectMeasure?.(index)
  }
  const [query, setQuery] = useState("")
  const available = rows.filter((row) =>
    row.values.some((cell) => cell.period === period),
  )
  const ordered = [
    ...new Set([
      ...priority.flatMap((pattern) =>
        available.filter((row) => pattern.test(row.label)),
      ),
      ...available,
    ]),
  ]
  const source = rows[selected]
  const valueOf = (row: typeof source) =>
    row.values
      .filter((cell) => cell.period === period)
      .map((cell) => cell.value)
      .join(" / ")
  const trend =
    source?.values
      .map((cell) => ({ ...cell, n: numberOf(cell.value) }))
      .filter((cell) => cell.n !== undefined)
      .sort((a, b) => periodRank(a.period) - periodRank(b.period)) ?? []
  const max =
    trend.reduce((largest, cell) => Math.max(largest, Math.abs(cell.n!)), 0) ||
    1
  const bottom = trend.some((cell) => cell.n! < 0) ? -max : 0
  const top = trend.every((cell) => cell.n! <= 0) && bottom < 0 ? 0 : max
  const range = top - bottom
  const title = {
    overview: "Overview",
    analysis: "Financial analysis",
    risks: "Risk screening",
    assistant: "Report assistant",
  }[view]
  const terms: string[] = query.toLowerCase().match(/[a-z0-9]+/g) ?? []
  const results =
    view === "assistant" && terms.length
      ? available.filter((row) =>
          row.label
            .toLowerCase()
            .split(/\W+/)
            .some((word) => word.length > 2 && terms.includes(word)),
        )
      : available
  const [riskFilter, setRiskFilter] = useState("All")
  const priorPeriod = periods.find(
    (p) =>
      periodRank(p) < periodRank(period) &&
      p.replace(/\d{4}/, "") === period.replace(/\d{4}/, ""),
  )
  const cellAt = (row: typeof source | undefined, p: string | undefined) => {
    const cells = row?.values.filter((cell) => cell.period === p)
    return cells?.length === 1 ? cells[0].value : undefined
  }
  const currentRaw = cellAt(source, period)
  const priorRaw = cellAt(source, priorPeriod)
  const now = numberOf(currentRaw),
    before = numberOf(priorRaw)
  const change =
    now !== undefined && before !== undefined && before > 0
      ? (now / before - 1) * 100
      : undefined
  const checks = [
    { title: "Net loss", pattern: priority[1], compare: false },
    {
      title: "Negative operating cash flow",
      pattern: priority[3],
      compare: false,
    },
    { title: "Revenue decline", pattern: priority[0], compare: true },
    {
      title: "Operating cash flow decline",
      pattern: priority[3],
      compare: true,
    },
  ]
    .map((rule) => {
      const matches = available.filter((row) => rule.pattern.test(row.label))
      const row = matches.length === 1 ? matches[0] : undefined
      const raw = cellAt(row, period),
        prior = cellAt(row, priorPeriod)
      const lossLabel = row && /^net loss$/i.test(row.label)
      const observed = numberOf(raw),
        threshold = rule.compare ? numberOf(prior) : 0
      const status =
        observed === undefined || threshold === undefined
          ? "Unavailable"
          : (lossLabel && !rule.compare ? observed !== 0 : observed < threshold)
            ? "Flagged"
            : "Clear"
      return { ...rule, row, raw, prior, status }
    })
    .sort(
      (a, b) => Number(b.status === "Flagged") - Number(a.status === "Flagged"),
    )
  const TablePanel = view === "analysis" ? "details" : "section"
  return (
    <div className={`upload-workspace upload-${view}`}>
      <header className="page-heading-row">
        <div>
          <h1>{title}</h1>
          <p className="upload-source-subtitle" title={name}>{name}</p>
        </div>
        <div className="heading-controls">
          <div
            className="sliding-selector floating-pill-selector upload-periods"
            role="group"
            aria-label="Reporting period"
          >
            {periods.map((p) => (
              <button
                type="button"
                className={`segment-button ${period === p ? "active" : ""}`}
                aria-pressed={period === p}
                key={p}
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <span className="sample-badge">Uploaded PDF</span>
        </div>
      </header>
      {view === "overview" && (
        <>
          <div className="overview-stats-grid">
            {ordered.slice(0, 4).map((row, i) => {
              const raw = valueOf(row)
              const category = priority.findIndex((pattern) =>
                pattern.test(row.label),
              )
              const tone =
                ["revenue", "profit", "assets", "cashflow", "profit"][
                  category
                ] ?? "assets"
              const prior = periods.find(
                (p) =>
                  periodRank(p) < periodRank(period) &&
                  p.replace(/\d{4}/, "") === period.replace(/\d{4}/, ""),
              )
              const previous = row.values.filter(
                (cell) => cell.period === prior,
              )
              const baseline =
                previous.length === 1 ? numberOf(previous[0].value) : undefined
              const current = numberOf(raw)
              const change =
                current !== undefined && baseline !== undefined && baseline > 0
                  ? (100 * (current - baseline)) / baseline
                  : undefined
              return (
                <MetricTile
                  key={rows.indexOf(row)}
                  label={row.label}
                  tone={"tile-" + tone}
                  index={i}
                  {...displayParts(raw, row.units, row.label)}
                  footer={
                    <>
                      {change !== undefined && (
                        <span
                          className={`comparison ${
                            category < 0 || category === 2 || change === 0
                              ? "neutral"
                              : change > 0
                                ? "positive"
                                : "negative"
                          }`}
                        >
                          {change > 0 ? "+" : ""}
                          {change.toFixed(1)}% vs {prior}
                        </span>
                      )}
                      <small className="report-page-ref">p. {row.page}</small>
                    </>
                  }
                />
              )
            })}
          </div>
        </>
      )}
      {(view === "overview" || view === "analysis") && source && (
        <section id="upload-analysis-chart" tabIndex={-1} className="perf-panel surface">
          <div className="panel-header">
            <div>
              <h2>
                {view === "analysis"
                  ? "Compare a financial measure"
                  : "Financial performance"}
              </h2>
              <p>
                {source.label} · {shortUnit(source.units)} · p. {source.page}
              </p>
            </div>
          </div>
          {view === "analysis" ? (
            <label className="measure-picker">
              Financial measure
              <select
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
              >
                {rows.map((row, i) => (
                  <option key={i} value={i}>
                    {row.label} · p. {row.page}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div
              className="chart-switch report-metrics"
              role="group"
              aria-label="Performance metric"
            >
              {rows.map((row, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                >
                  {row.label}
                  {rows.some(
                    (other, j) => j !== i && other.label === row.label,
                  ) && ` · p. ${row.page}`}
                </button>
              ))}
            </div>
          )}
          {view === "analysis" && (
            <dl className="measure-readings" aria-live="polite">
              <div>
                <dt>{period}</dt>
                <dd>{currentRaw ?? "Unavailable"}</dd>
              </div>
              <div>
                <dt>{priorPeriod ?? "Prior period"}</dt>
                <dd>{priorRaw ?? "Unavailable"}</dd>
              </div>
              <div>
                <dt>Period change</dt>
                <dd>
                  {change === undefined
                    ? "Unavailable"
                    : (change > 0 ? "+" : "") + change.toFixed(1) + "%"}
                </dd>
              </div>
            </dl>
          )}
          {trend.length > 0 ? (
            <div className="import-chart-scroll">
              <div
                key={selected}
                ref={revealChartWhenVisible}
                className="financial-bars import-bars"
                style={{ minWidth: trend.length * 84 }}
              >
                <div className="financial-grid" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((tick) => (
                    <span key={tick} style={{ bottom: tick * 25 + "%" }}>
                      <small>
                        {Intl.NumberFormat("en", {
                          notation: "compact",
                          maximumFractionDigits: 2,
                        }).format(bottom + (range * tick) / 4)}
                      </small>
                    </span>
                  ))}
                </div>
                {trend.map((cell, i) => (
                  <button
                    type="button"
                    aria-pressed={cell.period === period}
                    key={i}
                    onClick={() => setPeriod(cell.period)}
                  >
                    <span className="bar-track">
                      <i
                        style={{
                          bottom:
                            (100 * (Math.min(cell.n!, 0) - bottom)) / range +
                            "%",
                          height: (100 * Math.abs(cell.n!)) / range + "%",
                          transformOrigin: cell.n! < 0 ? "top" : "bottom",
                        }}
                      >
                        <b>{cell.value}</b>
                      </i>
                    </span>
                    <span>{cell.period}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p>No numeric values available for this measure.</p>
          )}
        </section>
      )}
      {view === "risks" ? (
        <>
          <section className="risks-summary-strip" aria-label="Uploaded report risk summary">
            <div className="summary-pill surface pill-triggered">
              <div className="summary-content">
                <span className="summary-label">Flagged</span>
                <strong className="summary-count tabular-nums">
                  {checks.filter((c) => c.status === "Flagged").length}
                </strong>
              </div>
            </div>
            <div className="summary-pill surface pill-not-triggered">
              <div className="summary-content">
                <span className="summary-label">Clear</span>
                <strong className="summary-count tabular-nums">
                  {checks.filter((c) => c.status === "Clear").length}
                </strong>
              </div>
            </div>
            <div className="summary-pill surface pill-not-assessable">
              <div className="summary-content">
                <span className="summary-label">Unavailable</span>
                <strong className="summary-count tabular-nums">
                  {checks.filter((c) => c.status === "Unavailable").length}
                </strong>
              </div>
            </div>
          </section>
          <section className="surface upload-section">
          <div className="risk-review-heading">
            <h2>Risk review</h2>
            <p role="status">
              {checks.filter((c) => c.status === "Flagged").length} flagged ·{" "}
              {checks.filter((c) => c.status !== "Unavailable").length} of{" "}
              {checks.length} checks assessable{period && ` for ${period}`}
            </p>
          </div>
          <div className="chart-switch" role="group" aria-label="Filter checks">
            {["All", "Flagged", "Clear", "Unavailable"].map((f) => (
              <button
                type="button"
                key={f}
                aria-pressed={riskFilter === f}
                onClick={() => setRiskFilter(f)}
              >
                {f}{" "}
                <span>
                  (
                  {f === "All"
                    ? checks.length
                    : checks.filter((c) => c.status === f).length}
                  )
                </span>
              </button>
            ))}
          </div>
          {checks
            .filter((c) => riskFilter === "All" || c.status === riskFilter)
            .map((c) => (
              <details key={c.title + period} className="report-risk">
                <summary>
                  <strong>{c.title}</strong>
                  <span
                    className={
                      "status-badge " +
                      {
                        Flagged: "badge-triggered",
                        Clear: "badge-not-triggered",
                        Unavailable: "badge-not-assessable",
                      }[c.status]
                    }
                  >
                    {c.status}
                  </span>
                </summary>
                <p>
                  {c.compare
                    ? "Flags a decrease from the previous comparable period."
                    : c.title === "Net loss"
                      ? "Flags a reported net loss or negative net income."
                      : "Flags operating cash flow below zero."}
                </p>
                {c.row ? (
                  <>
                    <p className="tabular-nums">
                      {period} · {c.raw ?? "Ambiguous or missing value"} ·{" "}
                      {shortUnit(c.row.units)} · p. {c.row.page}
                    </p>
                    {c.compare && (
                      <p>
                        {priorPeriod ?? "Prior period"} ·{" "}
                        {c.prior ?? "Comparable figure unavailable"}
                      </p>
                    )}
                    <button
                      type="button"
                      className="statement-download"
                      onClick={() => {
                        setSelected(rows.indexOf(c.row!))
                        onAnalysis()
                        requestAnimationFrame(() => {
                          document.getElementById("upload-analysis-chart")?.focus({ preventScroll: false })
                        })
                      }}
                    >
                      Explore {c.row.label} →
                    </button>
                  </>
                ) : (
                  <p>
                    A single matching statement row is needed to assess this
                    rule.
                  </p>
                )}
              </details>
            ))}
          {!checks.some(
            (c) => riskFilter === "All" || c.status === riskFilter,
          ) && <p>No {riskFilter.toLowerCase()} checks for this period.</p>}
        </section>
        </>
      ) : (
        <TablePanel className="surface upload-section report-statements">
          {view === "analysis" ? (
            <summary>
              Inspect statement figures · {available.length} measures
            </summary>
          ) : (
            <h2>
              {view === "assistant"
                ? "Find a reported figure"
                : "Reported figures"}
            </h2>
          )}
          {view === "assistant" && (
            <label>
              Search by measure{" "}
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. net income"
              />
            </label>
          )}
          <div className="table-wrapper surface">
            <div className="table-scroll-container">
              <table className="financial-table">
                <thead>
                  <tr>
                    <th scope="col">Line item</th>
                    {periods.map((p) => (
                      <th
                        scope="col"
                        key={p}
                        className={`text-right ${
                          p === period ? "selected-col-head" : ""
                        }`}
                      >
                        {p}
                        {p === period && (
                          <span className="col-selected-badge">Selected</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row) => (
                    <tr key={rows.indexOf(row)}>
                      <th scope="row">
                        {row.label}
                        <small className="report-row-source">
                          {shortUnit(row.units)} · p. {row.page}
                        </small>
                      </th>
                      {periods.map((p) => (
                        <td
                          key={p}
                          className={`text-right tabular-nums ${
                            p === period ? "selected-col-cell" : ""
                          }`}
                        >
                          {row.values
                            .filter((c) => c.period === p)
                            .map((c) => c.value)
                            .join(" / ") || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {!results.length && <p>No matching measure in this period.</p>}
        </TablePanel>
      )}
    </div>
  )
}

function shortUnit(note: string) {
  return (
    note.match(
      /\b(?:USD|EUR|GBP|CAD|dollars|euros|pounds|in) (?:thousands|millions|billions)\b/i,
    )?.[0] ?? "As reported"
  )
}
