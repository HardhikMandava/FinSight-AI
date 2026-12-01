import { motion, MotionConfig } from "motion/react"
import { EASE_OUT, SPRING, scrollReveal, cardEntrance } from "../utils/motion"
import { financialData, SAMPLE_NOTICE } from "../data/financialData"
import { evaluateRisks } from "../utils/riskEvaluation"
import LogoMark from "./LogoMark"
import CinematicProductSequence from "./CinematicProductSequence"
import LedgerViewer3D from "./LedgerViewer3D"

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

        {/* Interactive 3D Financial Ledger Product Viewer */}
        <LedgerViewer3D
          isReducedMotion={isReducedMotion}
          onExplore={onExplore}
        />

        {/* Condensed Post-3D Capabilities & CTA */}
        <motion.section className="condensed-summary-section" id="capabilities" {...scrollReveal(0)}>
          <div className="condensed-summary-header">
            <h2>Everything in one workspace.</h2>
            <p>
              Five-year statements, formula-backed ratios, rule-based risk flags, and local PDF citation lookup.
            </p>
          </div>
          <div className="condensed-cards-grid">
            <article className="surface condensed-card">
              <span className="condensed-tag">Analysis</span>
              <h3>Compare years &amp; ratios</h3>
              <p>9 GAAP ratios across FY2020–FY2024 with visible formulas and YoY deltas.</p>
            </article>
            <article className="surface condensed-card">
              <span className="condensed-tag">Screening</span>
              <h3>Trace every risk flag</h3>
              <p>7 rule-based thresholds showing Watch and Elevated triggers by period.</p>
            </article>
            <article className="surface condensed-card">
              <span className="condensed-tag">Documents</span>
              <h3>Upload &amp; verify PDFs</h3>
              <p>Client-side PDF parsing with page-level figure checks and demo assistant.</p>
            </article>
          </div>
          <div className="condensed-cta-bar">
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
          </div>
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
