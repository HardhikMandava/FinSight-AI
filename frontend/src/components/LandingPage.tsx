import { motion, MotionConfig } from "motion/react"
import { EASE_OUT, SPRING, scrollReveal, cardEntrance } from "../utils/motion"
import { financialData, SAMPLE_NOTICE } from "../data/financialData"
import { evaluateRisks } from "../utils/riskEvaluation"
import LogoMark from "./LogoMark"
import CinematicProductSequence from "./CinematicProductSequence"

type LandingPageProps = {
  onExplore: () => void
  onUpload: () => void
  isReducedMotion?: boolean
}

const heroMetrics = [
  { label: "Revenue", value: "$516M", detail: "+7.5% YoY", tone: "revenue" },
  {
    label: "Net income",
    value: "$43.86M",
    detail: "−8.6% YoY",
    tone: "profit",
  },
  {
    label: "Total assets",
    value: "$640M",
    detail: "+6.7% YoY",
    tone: "assets",
  },
  {
    label: "Operating cash flow",
    value: "$58M",
    detail: "−10.8% YoY",
    tone: "cash",
  },
]

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height="16"
      viewBox="0 0 24 24"
      width="16"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function MiniChart() {
  const years = Object.values(financialData)
  const max = Math.max(...years.map((item) => item.revenue))
  return (
    <div
      className="landing-chart"
      aria-label="Revenue from FY2020 to FY2024: 350, 390, 440, 480, and 516 million dollars"
      role="img"
    >
      {years.map((item, index) => (
        <div className="landing-chart-column" key={item.revenue}>
          <span className="landing-chart-value">${item.revenue}M</span>
          <motion.span
            className="landing-chart-bar"
            initial={{ height: "0%" }}
            animate={{ height: `${Math.round((item.revenue / max) * 100)}%` }}
            transition={{ duration: 0.6, delay: 0.2 + index * 0.07, ease: EASE_OUT }}
          />
          <span>FY{2020 + index}</span>
        </div>
      ))}
    </div>
  )
}

export default function LandingPage({
  onExplore,
  onUpload,
  isReducedMotion = false,
}: LandingPageProps) {
  const riskSummary = evaluateRisks("FY2024").summary

  const scrollToWorkflow = () => {
    document.getElementById("product-story")?.scrollIntoView({ behavior: isReducedMotion ? "auto" : "smooth" })
  }

  return (
    <MotionConfig reducedMotion={isReducedMotion ? "always" : "user"}>
    <div className="landing-page">
      {/* Skip to Main Content for Accessibility */}
      <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById("main-content")?.focus()}}>
        Skip to main content
      </a>

      <header className="landing-nav">
        <button
          aria-label="FinSight AI home"
          className="landing-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: isReducedMotion ? "auto" : "smooth" })}
          type="button"
        >
          <LogoMark />
          <span>
            FinSight <strong>AI</strong>
          </span>
        </button>
        <nav aria-label="Public navigation">
          <button onClick={scrollToWorkflow} type="button">
            How it works
          </button>
          <a href="#capabilities">Capabilities</a>
          <a href="#roadmap">Prototype scope</a>
        </nav>
        <button
          className="button landing-nav-cta"
          onClick={onExplore}
          type="button"
        >
          Explore demo <ArrowIcon />
        </button>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* Hero Section: Centered Monumental Direction */}
        <section className="landing-hero">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
          >
            <h1>Revenue grew 7.5%. Why did net income fall?</h1>
            <p>
              Open Northstar’s statements to see what changed, or bring your own PDF to compare figures and trace them to the source.
            </p>
            <div className="hero-actions">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING}
                className="button hero-primary"
                onClick={onExplore}
                type="button"
              >
                Explore sample report <ArrowIcon />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING}
                className="button hero-secondary"
                onClick={onUpload}
                type="button"
              >
                Analyze my PDF
              </motion.button>
            </div>
            <p className="hero-honesty">
              Northstar is a fictional sample. Your PDFs are processed in your browser.
            </p>
          </motion.div>

          {/* Wide Centered Interactive Stage */}
          <motion.div
            className="product-stage"
            aria-label="Preview of the FinSight workspace"
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
          >
            <div className="stage-glow" />
            <div className="preview-window surface">
              <div className="preview-rail" aria-hidden="true">
                <span className="preview-logo" style={{ background: "transparent", padding: 0 }}>
                  <LogoMark />
                </span>
                {[0, 1, 2, 3, 4].map((item) => (
                  <i className={item === 0 ? "active" : ""} key={item} />
                ))}
              </div>
              <div className="preview-content">
                <div className="preview-head">
                  <div>
                    <span className="preview-section-name">Overview</span>
                    <strong>Northstar Manufacturing</strong>
                  </div>
                  <span className="preview-period-badge">FY2024</span>
                </div>
                <div className="preview-metrics">
                  {heroMetrics.map((metric, idx) => (
                    <motion.article
                      className={`preview-metric ${metric.tone}`}
                      key={metric.label}
                      {...cardEntrance(idx + 2)}
                      whileHover={{ y: -2, scale: 1.015 }}
                    >
                      <span className="metric-label">{metric.label}</span>
                      <strong className="metric-value tabular-nums">{metric.value}</strong>
                      <span className="metric-change tabular-nums">{metric.detail}</span>
                    </motion.article>
                  ))}
                </div>
                <div className="preview-lower">
                  <article className="preview-chart-card">
                    <div className="preview-card-header">
                      <strong>Revenue trajectory</strong>
                      <span>USD millions</span>
                    </div>
                    <MiniChart />
                  </article>
                  <article className="preview-risk-card">
                    <div className="preview-card-header">
                      <strong>Risk screening</strong>
                      <span>7 indicators</span>
                    </div>
                    <div className="risk-metric-box">
                      <strong className="risk-count tabular-nums">
                        {riskSummary.triggered}
                        <span> / 7</span>
                      </strong>
                      <p>Triggered flags</p>
                    </div>
                    <div className="risk-card-footer">
                      <i className="status-dot" />
                      <span>
                        Margin, cash flow, liquidity, and debt changes monitored.
                      </span>
                    </div>
                  </article>
                </div>
              </div>
            </div>
            <motion.div
              className="floating-proof proof-source"
              initial={{ opacity: 0, x: -16, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.35, ...SPRING }}
            >
              <span className="proof-tag">01</span>
              <div>
                <strong>Reported figure</strong>
                <small>Revenue $516M · FY2024</small>
              </div>
            </motion.div>
            <motion.div
              className="floating-proof proof-formula"
              initial={{ opacity: 0, x: 16, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.45, ...SPRING }}
            >
              <span className="proof-tag">fx</span>
              <div>
                <strong>Net margin formula</strong>
                <small>43.86 ÷ 516 = 8.5%</small>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Section 6: Cinematic Apple-Style Scroll Product Presentation */}
        <CinematicProductSequence
          isReducedMotion={isReducedMotion}
          onExplore={onExplore}
        />

        {/* Core Capabilities Section */}
        <section className="capabilities-section" id="capabilities">
          <motion.article className="capability-editorial capability-analysis" {...scrollReveal(0)}>
            <div className="capability-copy">
              <h2>Compare years. See the formula.</h2>
              <p>
                Inspect five-year historical performance, compare fiscal periods,
                and check each calculation against the sample statements.
              </p>
              <button
                className="button text-link"
                onClick={() => { window.location.hash = "/analysis" }}
                type="button"
              >
                Open analysis <ArrowIcon />
              </button>
            </div>
            <div className="ratio-composition surface">
              <div className="ratio-orbit">
                <span>8.5%</span>
                <small>Net margin</small>
              </div>
              <div className="ratio-detail">
                <span>FY2023</span>
                <strong>10.0%</strong>
              </div>
              <div className="ratio-detail current">
                <span>FY2024</span>
                <strong>8.5%</strong>
              </div>
              <p>−1.5 percentage points YoY</p>
            </div>
          </motion.article>

          <motion.article className="capability-editorial capability-risk" {...scrollReveal(0.06)}>
            <div className="rule-list-visual">
              <div>
                <i className="watch" />
                <span>
                  <strong>Cash flow declined</strong>
                  <small>Watch · Triggered</small>
                </span>
                <b>−10.8%</b>
              </div>
              <div>
                <i className="watch" />
                <span>
                  <strong>Current ratio declined</strong>
                  <small>Watch · Triggered</small>
                </span>
                <b>1.58×</b>
              </div>
              <div>
                <i className="clear" />
                <span>
                  <strong>Negative cash flow</strong>
                  <small>Elevated · Not triggered</small>
                </span>
                <b>$58M</b>
              </div>
            </div>
            <div className="capability-copy">
              <h2>See what triggered each flag.</h2>
              <p>
                Inspect each threshold alongside the figures that triggered it. Switch fiscal years to see when a signal first appeared.
              </p>
            </div>
          </motion.article>

          <motion.article className="capability-editorial capability-evidence" {...scrollReveal(0.08)}>
            <div className="capability-copy">
              <h2>Answers that show their working.</h2>
              <p>
                Explore Northstar’s financial questions, or search an uploaded report for a measure and check its source page.
              </p>
            </div>
            <blockquote className="assistant-preview surface">
              <span className="assistant-source-label">Demo assistant</span>
              <p>
                Revenue increased by <mark>7.5%</mark>, from $480M in FY2023 to
                $516M in FY2024. Operating cash flow declined from $65M to $58M.
              </p>
              <footer>
                <span>Calculated from fictional dataset</span>
                <span>FY2023–FY2024</span>
              </footer>
            </blockquote>
          </motion.article>
        </section>

        {/* Traceability Lineage Section */}
        <motion.section className="trace-section" {...scrollReveal(0)}>
          <div>
            <h2>Where the figures come from</h2>
          </div>
          <div className="trace-stack">
            <motion.article className="surface" whileHover={{ y: -2, scale: 1.01 }} transition={SPRING}>
              <span className="trace-layer-label">Report</span>
              <div>
                <h3>Reported statement figures</h3>
                <p>
                  View annual figures from the Northstar sample report.
                </p>
              </div>
              <b className="tabular-nums">$516M</b>
            </motion.article>
            <motion.article className="surface" whileHover={{ y: -2, scale: 1.01 }} transition={SPRING}>
              <span className="trace-layer-label">Formula</span>
              <div>
                <h3>Ratio calculations</h3>
                <p>
                  Mathematical ratios and percentage changes with visible definitions.
                </p>
              </div>
              <b className="tabular-nums">8.5%</b>
            </motion.article>
            <motion.article className="surface" whileHover={{ y: -2, scale: 1.01 }} transition={SPRING}>
              <span className="trace-layer-label">Lineage</span>
              <div>
                <h3>Evidence & citations</h3>
                <p>
                  Check extracted figures against the text on their original PDF page.
                </p>
              </div>
              <b>PDF page</b>
            </motion.article>
          </div>
        </motion.section>

        {/* Prototype Scope Matrix */}
        <motion.section className="scope-section" id="roadmap" {...scrollReveal(0)}>
          <div className="scope-intro">
            <h2>What you can explore today.</h2>
          </div>
          <div className="scope-columns">
            <motion.article className="surface scope-card-available" whileHover={{ y: -2 }} transition={SPRING}>
              <h3 className="scope-col-header">Available in this demo</h3>
              <ul>
                <li>Five-year Northstar Manufacturing dataset (FY2020–FY2024)</li>
                <li>9 calculated financial ratios with missing-data handling</li>
                <li>7 rule-based screening flags with Watch & Elevated severities</li>
                <li>Local PDF analysis with page-by-page text and financial figures</li>
                <li>Interactive demo assistant answering financial queries</li>
              </ul>
            </motion.article>
            <motion.article className="surface scope-card-planned" whileHover={{ y: -2 }} transition={SPRING}>
              <h3 className="scope-col-header">Requires backend integration</h3>
              <ul>
                <li>Server-side PDF OCR parsing and table extraction</li>
                <li>Document-grounded language model reasoning</li>
                <li>Page-level bounding box highlights and citation anchors</li>
                <li>User accounts, persistent libraries, and multi-tenant workspaces</li>
              </ul>
            </motion.article>
          </div>
        </motion.section>

        {/* Final CTA Section */}
        <motion.section className="landing-final" {...scrollReveal(0)}>
          <h2>Explore Northstar’s financials.</h2>
          <p>
            Inspect the five-year Northstar dataset across overview, analysis, risk screening,
            and the interactive demo assistant.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING}
            className="button hero-primary"
            onClick={onExplore}
            type="button"
          >
            Launch demo workspace <ArrowIcon />
          </motion.button>
        </motion.section>
      </main>

      {/* Landing Footer with Single Exact Disclosure */}
      <footer className="landing-footer">
        <div className="landing-footer-top">
          <div className="landing-brand">
            <LogoMark />
            <span>FinSight AI</span>
          </div>
          <p className="landing-tagline">
            Financial document intelligence prototype combining reported statement figures,
            financial ratios, and risk indicators.
          </p>
        </div>
        <div className="landing-footer-links">
          <button onClick={scrollToWorkflow} type="button">
            How it works
          </button>
          <a href="#capabilities">Capabilities</a>
          <a href="#roadmap">Prototype scope</a>
          <button onClick={onExplore} type="button">
            Open demo
          </button>
        </div>
        <p className="landing-disclosure">{SAMPLE_NOTICE}</p>
      </footer>
    </div>
    </MotionConfig>
  )
}
