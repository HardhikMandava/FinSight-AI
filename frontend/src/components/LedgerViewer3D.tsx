import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react"
import { motion } from "motion/react"
import {
  financialData,
  getPriorPeriod,
  PERIODS_CHRONOLOGICAL,
  type Period,
} from "../data/financialData"
import { EASE_OUT, SPRING, scrollReveal } from "../utils/motion"
import type { FocusMetric } from "./LedgerScene3D"

const LazyLedgerScene3D = lazy(() => import("./LedgerScene3D"))

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    )
  } catch {
    return false
  }
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function WebGLFallback({
  selectedPeriod,
  onSelectPeriod,
  focusMetric,
}: {
  selectedPeriod: Period
  onSelectPeriod: (period: Period) => void
  focusMetric: FocusMetric
}) {
  const maxRevenue = 516
  const activeKey = focusMetric === "all" ? "revenue" : focusMetric
  const barColors: Record<"revenue" | "income" | "cashFlow", string> = {
    revenue: "var(--cat-revenue)",
    income: "var(--cat-profit)",
    cashFlow: "var(--cat-cashflow)",
  }

  return (
    <div className="r3f-fallback-card" role="region" aria-label="2D financial ledger fallback view">
      <div className="r3f-fallback-header">
        <span>Interactive 2D Fallback</span>
        <small>WebGL 3D view unavailable on this device</small>
      </div>
      <div className="r3f-fallback-bars">
        {PERIODS_CHRONOLOGICAL.map((period) => {
          const d = financialData[period]
          const val = d[activeKey]
          const maxVal = activeKey === "revenue" ? maxRevenue : activeKey === "income" ? 50 : 70
          const heightPct = Math.round((val / maxVal) * 100)
          const active = period === selectedPeriod
          return (
            <button
              key={period}
              type="button"
              className={`r3f-fallback-col ${active ? "active" : ""}`}
              aria-pressed={active}
              onClick={() => onSelectPeriod(period)}
            >
              <span className="r3f-fallback-val tabular-nums">${val}M</span>
              <span className="r3f-fallback-track">
                <span
                  className="r3f-fallback-fill"
                  style={{
                    height: `${heightPct}%`,
                    background: barColors[activeKey],
                  }}
                />
              </span>
              <span className="r3f-fallback-year">{period}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ChunkLoadingView() {
  return (
    <div className="r3f-chunk-loader" role="status" aria-live="polite">
      <span className="r3f-loader-spinner" aria-hidden="true" />
      <span>Initializing 3D financial ledger…</span>
    </div>
  )
}

export default function LedgerViewer3D({
  isReducedMotion = false,
  onExplore,
}: {
  isReducedMotion?: boolean
  onExplore: () => void
}) {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("FY2024")
  const [focusMetric, setFocusMetric] = useState<FocusMetric>("all")
  const [autoRotate, setAutoRotate] = useState(!isReducedMotion)
  const [resetSignal, setResetSignal] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [hasWebGL, setHasWebGL] = useState(true)
  const [isDarkTheme, setIsDarkTheme] = useState(false)
  const [shouldLoadScene, setShouldLoadScene] = useState(
    () => typeof IntersectionObserver === "undefined",
  )
  const [isSceneVisible, setIsSceneVisible] = useState(true)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setHasWebGL(detectWebGL())
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile)

    const syncTheme = () => {
      setIsDarkTheme(document.documentElement.getAttribute("data-theme") === "dark")
    }
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    })

    return () => {
      window.removeEventListener("resize", checkMobile)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadScene(true)
      return
    }
    const sectionEl = sectionRef.current
    if (!sectionEl) return

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadScene(true)
          loadObserver.disconnect()
        }
      },
      { rootMargin: "320px 0px" },
    )
    loadObserver.observe(sectionEl)

    const canvasEl = canvasWrapRef.current
    let visObserver: IntersectionObserver | null = null
    if (canvasEl) {
      visObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (entry) {
            setIsSceneVisible(entry.isIntersecting && document.visibilityState === "visible")
          }
        },
        { threshold: 0.05 },
      )
      visObserver.observe(canvasEl)
    }

    const onVisChange = () => {
      if (document.visibilityState !== "visible") setIsSceneVisible(false)
    }
    document.addEventListener("visibilitychange", onVisChange)

    return () => {
      loadObserver.disconnect()
      visObserver?.disconnect()
      document.removeEventListener("visibilitychange", onVisChange)
    }
  }, [])

  useEffect(() => {
    if (isReducedMotion) setAutoRotate(false)
  }, [isReducedMotion])

  const current = financialData[selectedPeriod]
  const priorPeriod = getPriorPeriod(selectedPeriod)
  const prior = priorPeriod ? financialData[priorPeriod] : undefined
  const revYoY = prior
    ? (((current.revenue - prior.revenue) / prior.revenue) * 100).toFixed(1)
    : null

  const fallbackNode = (
    <WebGLFallback
      selectedPeriod={selectedPeriod}
      onSelectPeriod={setSelectedPeriod}
      focusMetric={focusMetric}
    />
  )

  return (
    <motion.section
      ref={sectionRef}
      aria-label="Interactive 3D Financial Ledger Viewer"
      className="ledger-3d-section"
      {...scrollReveal(0)}
    >
      <div className="ledger-3d-header">
        <div>
          <h2>Inspect five years in three dimensions.</h2>
          <p>
            Drag to orbit the Glass Ledger sculpture, click any fiscal pillar to inspect reported figures,
            or use the accessible controls below.
          </p>
        </div>
        <div className="ledger-3d-actions">
          <button
            type="button"
            className="button ledger-3d-control-btn"
            aria-pressed={autoRotate}
            disabled={isReducedMotion}
            onClick={() => setAutoRotate((prev) => !prev)}
          >
            {autoRotate ? "Pause rotation" : "Auto-rotate"}
          </button>
          <button
            type="button"
            className="button ledger-3d-control-btn"
            onClick={() => setResetSignal((n) => n + 1)}
          >
            Reset view
          </button>
        </div>
      </div>

      <div className="ledger-3d-grid surface">
        {/* 3D Canvas Stage */}
        <div ref={canvasWrapRef} className="ledger-3d-canvas-wrap">
          {hasWebGL ? (
            shouldLoadScene ? (
              <SceneErrorBoundary fallback={fallbackNode}>
                <Suspense fallback={<ChunkLoadingView />}>
                  <LazyLedgerScene3D
                    selectedPeriod={selectedPeriod}
                    onSelectPeriod={setSelectedPeriod}
                    focusMetric={focusMetric}
                    autoRotate={autoRotate}
                    isReducedMotion={isReducedMotion}
                    isMobile={isMobile}
                    isDarkTheme={isDarkTheme}
                    paused={!isSceneVisible}
                    resetSignal={resetSignal}
                    fallback={fallbackNode}
                  />
                </Suspense>
              </SceneErrorBoundary>
            ) : (
              <ChunkLoadingView />
            )
          ) : (
            fallbackNode
          )}
          <div className="ledger-3d-hint" aria-hidden="true">
            <span>Drag to orbit · Scroll remains unlocked · Click a pillar</span>
          </div>
        </div>

        {/* Accessible DOM Controls & Readout */}
        <div className="ledger-3d-sidebar">
          <div className="ledger-3d-control-group">
            <span className="ledger-3d-label">Fiscal year</span>
            <div className="ledger-3d-pills" role="group" aria-label="Select fiscal year">
              {PERIODS_CHRONOLOGICAL.map((p) => {
                const active = p === selectedPeriod
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    className={`segment-button ${active ? "active" : ""}`}
                    onClick={() => setSelectedPeriod(p)}
                  >
                    {active && (
                      <motion.span
                        layoutId="ledger-3d-year-pill"
                        className="motion-pill-bg"
                        transition={SPRING}
                      />
                    )}
                    <span className="segment-label">{p}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="ledger-3d-control-group">
            <span className="ledger-3d-label">Highlight pillar</span>
            <div className="ledger-3d-pills" role="group" aria-label="Filter 3D pillars">
              {(
                [
                  ["all", "All"],
                  ["revenue", "Revenue"],
                  ["income", "Net income"],
                  ["cashFlow", "Cash flow"],
                ] as const
              ).map(([key, label]) => {
                const active = focusMetric === key
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    className={`segment-button ${active ? "active" : ""}`}
                    onClick={() => setFocusMetric(key)}
                  >
                    {active && (
                      <motion.span
                        layoutId="ledger-3d-metric-pill"
                        className="motion-pill-bg"
                        transition={SPRING}
                      />
                    )}
                    <span className="segment-label">{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <motion.div
            key={selectedPeriod}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="ledger-3d-readout"
          >
            <div className="readout-head">
              <strong>Northstar · {selectedPeriod}</strong>
              {revYoY !== null ? (
                <span className="readout-delta tabular-nums">
                  {Number(revYoY) >= 0 ? "+" : ""}
                  {revYoY}% rev YoY
                </span>
              ) : (
                <span className="readout-delta muted">Baseline year</span>
              )}
            </div>

            <dl className="readout-metrics">
              <div className="readout-item tone-revenue">
                <dt>Revenue</dt>
                <dd className="tabular-nums">${current.revenue}M</dd>
              </div>
              <div className="readout-item tone-profit">
                <dt>Net income</dt>
                <dd className="tabular-nums">${current.income}M</dd>
              </div>
              <div className="readout-item tone-cashflow">
                <dt>Operating cash flow</dt>
                <dd className="tabular-nums">${current.cashFlow}M</dd>
              </div>
              <div className="readout-item tone-assets">
                <dt>Net profit margin</dt>
                <dd className="tabular-nums">{current.margin.toFixed(1)}%</dd>
              </div>
            </dl>
          </motion.div>

          <button
            type="button"
            className="button hero-primary ledger-3d-cta"
            onClick={onExplore}
          >
            Open {selectedPeriod} in workspace →
          </button>
        </div>
      </div>
    </motion.section>
  )
}
