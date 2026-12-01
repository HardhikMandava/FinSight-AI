import { motion, AnimatePresence, MotionConfig } from "motion/react"
import { SPRING, EASE_OUT, pageTransition, tabTransition, panelEntrance } from "./utils/motion"
import MetricTile from "./components/MetricTile"
import UploadedWorkspace, { getReportPeriods } from "./components/UploadedWorkspace"
import { readReport } from "./lib/pdfReport"
import { groupKeys } from "./utils/groupKeys"
import FinancialBarChart from "./components/FinancialBarChart"
import WorkspaceSearch from "./components/WorkspaceSearch"
import { revealChartWhenVisible } from "./utils/chartMotion"
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"
import DocumentsPage, { type LocalDocument } from "./components/DocumentsPage"
import AnalysisPage from "./components/AnalysisPage"
import RisksPage from "./components/RisksPage"
import AssistantPage from "./components/AssistantPage"
import LandingPage from "./components/LandingPage"
import LogoMark from "./components/LogoMark"
import {
  type Period,
  PERIODS_NEWEST_FIRST,

  financialData,
  getPriorPeriod,
  SAMPLE_NOTICE,
} from "./data/financialData"

type Metric = "revenue" | "income" | "cashFlow"
export type Appearance = "dark" | "light" | "system"
export type NavLayout = "sidebar" | "topbar"
export type Density = "comfortable" | "compact"
export type TextSize = "default" | "large"
type ActivePage = "overview" | "documents" | "analysis" | "risks" | "assistant"
type AppRoute = ActivePage | "landing"
type IconName = "overview" | "document" | "analysis" | "assistant" | "risk" | "settings" | "menu" | "close" | "arrowUp" | "arrowDown" | "minus" | "info" | "sun" | "moon" | "system" | "check" | "externalLink"

export interface UserPreferences {
  appearance: Appearance
  navLayout: NavLayout
  density: Density
  textSize: TextSize
  reducedMotion: boolean
  reducedTransparency: boolean
  highContrast: boolean
}

interface NavItem {
  label: string
  icon: IconName
  page?: ActivePage
}

interface SelectorOption<T> {
  key: T
  label: string
}

interface AddDocumentResult {
  ok: boolean
  error?: string
}

interface IconProps {
  name: IconName
  size?: number
}

const navItems: NavItem[] = [
  { label: "Overview", icon: "overview", page: "overview" },
  { label: "Documents", icon: "document", page: "documents" },
  { label: "Analysis", icon: "analysis", page: "analysis" },
  { label: "Risks", icon: "risk", page: "risks" },
  { label: "Assistant", icon: "assistant", page: "assistant" },
]

function Icon({ name, size = 18 }: IconProps) {
  const paths: Record<IconName, ReactNode> = {
    overview: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    document: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
    analysis: (
      <>
        <path d="M4 20V11M10 20V5M16 20v-7M22 20H2" />
        <path d="m4 8 5-4 6 5 5-4" />
      </>
    ),
    assistant: (
      <path d="m12 3-1.2 4a5.3 5.3 0 0 1-3.6 3.6L3 12l4.2 1.4a5.3 5.3 0 0 1 3.6 3.6l1.2 4 1.2-4a5.3 5.3 0 0 1 3.6-3.6L21 12l-4.2-1.4A5.3 5.3 0 0 1 13.2 7Z" />
    ),
    risk: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="M12 8v5M12 17h.01" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1 1.55V21h-4v-.08a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3v-4h.08a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3h4v.08a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.55 1H21v4h-.08a1.7 1.7 0 0 0-1.52 1Z" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrowUp: <path d="m18 15-6-6-6 6" />,
    arrowDown: <path d="m6 9 6 6 6-6" />,
    minus: <path d="M5 12h14" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />,
    system: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    externalLink: (
      <>
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <path d="M15 3h6v6M10 14 21 3" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="icon"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  )
}

const Button =
  forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
    function Button({ children, className = "", ...props }, ref) {
      return (
        <button
          className={`button ${className}`}
          ref={ref}
          type="button"
          {...props}
        >
          {children}
        </button>
      )
    },
  )

function Brand({ mini = false }: { mini?: boolean }) {
  return (
    <div className={`brand ${mini ? "brand-mini" : ""}`} title="FinSight AI">
      <LogoMark />
      {!mini && <span>FinSight AI</span>}
    </div>
  )
}

/* ─── Desktop Layout 1: Floating Sidebar Rail ───────────────────────────────── */

function Sidebar({
  activePage,
  onLanding,
  onNavigate,
  onSettings,
}: {
  activePage: ActivePage
  onLanding: () => void
  onNavigate: (page: ActivePage) => void
  onSettings: (trigger: HTMLButtonElement) => void
}) {
  return (
    <aside aria-label="Sidebar navigation" className="sidebar-rail-wrap">
      <nav aria-label="Sidebar destinations" className="sidebar surface">
        <div className="sidebar-brand-wrap">
          <Brand mini /><strong className="rail-caption">FinSight AI</strong>
        </div>
        <div className="sidebar-links">
          {navItems.map((item) => {
            const isActive = item.page !== undefined && item.page === activePage
            const isEnabled = item.page !== undefined
            return (
              <Button
                key={item.label}
                aria-current={isActive ? "page" : undefined}
                aria-disabled={!isEnabled}
                aria-label={item.label}
                className={`sidebar-button ${isActive ? "active" : ""} ${
                  !isEnabled ? "unavailable" : ""
                }`}
                data-tooltip={item.label}
                onClick={
                  isEnabled && !isActive
                    ? () => onNavigate(item.page!)
                    : undefined
                }
              >
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="sidebar-nav-indicator"
                    className="motion-sidebar-indicator"
                    transition={SPRING}
                  />
                )}
                <Icon name={item.icon} size={18} /><span className="rail-caption">{item.label}</span>
              </Button>
            )
          })}
        </div>
        <div className="sidebar-bottom">
          <Button
            aria-label="Return to public site"
            className="sidebar-button"
            data-tooltip="Public site"
            onClick={onLanding}
          >
            <Icon name="externalLink" size={18} /><span className="rail-caption">Public site</span>
          </Button>
          <Button
            aria-label="Settings"
            className="sidebar-button sidebar-settings"
            data-tooltip="Settings"
            onClick={(event) => onSettings(event.currentTarget)}
          >
            <Icon name="settings" size={18} /><span className="rail-caption">Settings</span>
          </Button>
        </div>
      </nav>
    </aside>
  )
}

/* ─── Desktop Layout 2: Floating Top Bar Capsule ───────────────────────────── */

function TopBarNav({
  activePage,
  onLanding,
  onNavigate,
  onSettings,
}: {
  activePage: ActivePage
  onLanding: () => void
  onNavigate: (page: ActivePage) => void
  onSettings: (trigger: HTMLButtonElement) => void
}) {
  return (
    <header className="topbar-header-wrap" role="banner">
      <div className="topbar-floating-bar surface">
        <Brand />
        <nav aria-label="Primary navigation" className="top-nav-capsule">
          <span className="sr-only" id="coming-next-top">
            Coming next. This destination is not available in the prototype.
          </span>
          {navItems.map((item) => {
            const isActive = item.page !== undefined && item.page === activePage
            const isEnabled = item.page !== undefined
            return (
              <Button
                key={item.label}
                aria-current={isActive ? "page" : undefined}
                aria-describedby={!isEnabled ? "coming-next-top" : undefined}
                aria-disabled={!isEnabled}
                className={`top-nav-link ${isActive ? "active" : ""} ${
                  !isEnabled ? "unavailable" : ""
                }`}
                data-tooltip={!isEnabled ? "Coming next" : undefined}
                onClick={
                  isEnabled && !isActive
                    ? () => onNavigate(item.page!)
                    : undefined
                }
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="topbar-nav-indicator"
                    className="motion-topbar-indicator"
                    transition={SPRING}
                  />
                )}
              </Button>
            )
          })}
        </nav>
        <div className="topbar-right">
          <Button className="public-site-button" onClick={onLanding}>
            <Icon name="externalLink" size={14} />
            <span>Public site</span>
          </Button>
          <Button
            className="settings-button"
            onClick={(event) => onSettings(event.currentTarget)}
          >
            <Icon name="settings" size={14} />
            <span>Settings</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

/* ─── Mobile Chrome & Drawer ─────────────────────────────────────────────────── */

function MobileTopBar({
  onMenu,
  onSettings,
}: {
  onMenu: () => void
  onSettings: (trigger: HTMLButtonElement) => void
}) {
  return (
    <header className="mobile-top-bar" role="banner">
      <Brand />
      <div className="mobile-top-actions">
        <Button
          aria-label="Settings"
          className="mobile-top-btn"
          onClick={(event) => onSettings(event.currentTarget)}
        >
          <Icon name="settings" size={16} />
        </Button>
        <Button
          aria-label="Open navigation menu"
          className="mobile-menu-btn"
          onClick={onMenu}
        >
          <Icon name="menu" size={16} />
          <span>Menu</span>
        </Button>
      </div>
    </header>
  )
}

function MobileDrawer({
  activePage,
  isOpen,
  onClose,
  onLanding,
  onNavigate,
  onSettings,
}: {
  activePage: ActivePage
  isOpen: boolean
  onClose: () => void
  onLanding: () => void
  onNavigate: (page: ActivePage) => void
  onSettings: (trigger: HTMLButtonElement) => void
}) {
  const drawerRef = useRef<HTMLElement>(null)
  const prevFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      prevFocusedRef.current = (document.activeElement as HTMLElement)
      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled])",
      )
      focusable?.[0]?.focus()

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault()
          onClose()
          return
        }
        if (event.key === "Tab" && focusable && focusable.length > 0) {
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }
      document.addEventListener("keydown", handleKeyDown)
      document.body.classList.add("drawer-open")
      return () => {
        document.removeEventListener("keydown", handleKeyDown)
        document.body.classList.remove("drawer-open")
        prevFocusedRef.current?.focus()
      }
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="mobile-drawer-layer" key="mobile-drawer">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mobile-drawer-backdrop"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            aria-label="Mobile navigation drawer"
            aria-modal="true"
            className="mobile-drawer surface"
            ref={drawerRef}
            role="dialog"
          >
            <div className="mobile-drawer-header">
              <Brand />
              <Button
                aria-label="Close menu"
                className="close-button"
                onClick={onClose}
              >
                <Icon name="close" size={16} />
              </Button>
            </div>
            <nav aria-label="Mobile destinations" className="mobile-drawer-nav">
              {navItems.map((item) => {
                const isActive = item.page !== undefined && item.page === activePage
                const isEnabled = item.page !== undefined
                return (
                  <Button
                    key={item.label}
                    aria-current={isActive ? "page" : undefined}
                    aria-disabled={!isEnabled}
                    className={`mobile-drawer-link ${isActive ? "active" : ""}`}
                    onClick={
                      isEnabled
                        ? () => {
                            if (!isActive) onNavigate(item.page!)
                            onClose()
                          }
                        : undefined
                    }
                  >
                    <Icon name={item.icon} size={18} />
                    <span>{item.label}</span>
                    {!isEnabled && (
                      <small className="coming-next-badge">Coming next</small>
                    )}
                  </Button>
                )
              })}
            </nav>
            <div className="mobile-drawer-footer">
              <Button
                className="mobile-drawer-link"
                onClick={() => {
                  onLanding()
                  onClose()
                }}
              >
                <Icon name="externalLink" size={18} />
                <span>Public site</span>
              </Button>
              <Button
                className="mobile-drawer-link mobile-drawer-settings"
                onClick={(event) => {
                  onSettings(event.currentTarget)
                  onClose()
                }}
              >
                <Icon name="settings" size={18} />
                <span>Settings</span>
              </Button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ─── UI Widgets ────────────────────────────────────────────────────────────── */

function SlidingSelector<T extends string>({
  ariaLabel,
  className,
  onChange,
  options,
  value,
}: {
  ariaLabel: string
  className: string
  onChange: (value: T) => void
  options: SelectorOption<T>[]
  value: T
}) {
  const selectorId = useId()
  return (
    <div
      aria-label={ariaLabel}
      className={`segmented ${className}`}
      onKeyDown={groupKeys} role="radiogroup"
    >
      {options.map((option) => {
        const isSelected = value === option.key
        return (
          <Button
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            role="radio"
            className={`segment-button ${isSelected ? "active" : ""}`}
            key={option.key}
            onClick={() => onChange(option.key)}
          >
            {isSelected && (
              <motion.span
                aria-hidden="true"
                layoutId={`segment-pill-${selectorId}`}
                className="motion-pill-bg"
                transition={SPRING}
              />
            )}
            <span className="segment-label">{option.label}</span>
          </Button>
        )
      })}
    </div>
  )
}

function Comparison({
  change,
  neutral,
  priorPeriod,
}: {
  change?: number
  neutral?: boolean
  priorPeriod?: Period
}) {
  if (change === undefined || !priorPeriod) {
    return (
      <div className="comparison muted">
        <Icon name="minus" size={13} />
        <span>Prior year unavailable</span>
      </div>
    )
  }
  if (change === 0) return <span className="comparison neutral">Unchanged vs {priorPeriod}</span>
  const positive = change > 0
  return (
    <div
      className={`comparison ${
        neutral ? "neutral" : positive ? "positive" : "negative"
      }`}
    >
      <Icon name={positive ? "arrowUp" : "arrowDown"} size={13} />
      <span>
        {positive ? "+" : "−"}
        {Math.abs(change).toFixed(1)}% vs {priorPeriod}
      </span>
    </div>
  )
}

/* ─── Financial Snapshot (Left Column) ──────────────────────────────────────── */

function FinancialSnapshot({
  period,
  current,
  hasComparison,
  priorPeriod,
  comparison,
  isReducedMotion = false,
}: {
  period: Period
  current: typeof financialData.FY2024
  hasComparison: boolean
  priorPeriod?: Period
  comparison: (value: number, prior: number) => number
  isReducedMotion?: boolean
}) {
  const previous = priorPeriod ? financialData[priorPeriod] : undefined

  const tiles = [
    {
      label: "Revenue",
      value: current.revenue,
      change:
        hasComparison && previous
          ? comparison(current.revenue, previous.revenue)
          : undefined,
      neutral: false,
      color: "tile-revenue",
    },
    {
      label: "Net income",
      value: current.income,
      change:
        hasComparison && previous
          ? comparison(current.income, previous.income)
          : undefined,
      neutral: false,
      color: "tile-profit",
    },
    {
      label: "Total assets",
      value: current.assets,
      change:
        hasComparison && previous
          ? comparison(current.assets, previous.assets)
          : undefined,
      neutral: true,
      color: "tile-assets",
    },
    {
      label: "Operating cash flow",
      value: current.cashFlow,
      change:
        hasComparison && previous
          ? comparison(current.cashFlow, previous.cashFlow)
          : undefined,
      neutral: false,
      color: "tile-cashflow",
    },
  ]

  return (
    <div className="overview-stats-grid">
      {tiles.map((tile, i) => (
        <MetricTile key={tile.label} label={tile.label} tone={tile.color} index={i}
          value={tile.value} prefix="$" suffix="M" reducedMotion={isReducedMotion}
          footer={<Comparison change={tile.change} neutral={tile.neutral} priorPeriod={priorPeriod} />} />
      ))}
    </div>
  )
}

/* ─── Capital Structure Donut Card (Reference-Inspired) ───────────────────── */

function CapitalStructureDonut({ period }: { period: Period }) {
  const current = financialData[period]
  const totalAssets = current.assets
  const segments = [
    { label: "Shareholders’ equity", value: current.equity, stroke: "var(--cat-revenue)" },
    { label: "Interest-bearing debt", value: current.interestBearingDebt, stroke: "var(--cat-assets)" },
    { label: "Other liabilities", value: current.totalLiabilities - current.interestBearingDebt, stroke: "var(--cat-cashflow)" },
  ].map(segment => ({ ...segment, pct: (100 * segment.value / totalAssets).toFixed(1) }))

  const radius = 54
  const circumference = 2 * Math.PI * radius

  return (
    <motion.div className="capital-donut-card surface" {...panelEntrance(0.16)}>
      <div className="donut-card-header">
        <h2>How assets are financed</h2>
        <p>Debt, other liabilities & equity · {period}</p>
      </div>
      <div className="donut-body">
        <div className="donut-chart-wrap">
          <svg key={period} ref={revealChartWhenVisible} role="img" aria-label={`Funding mix for ${period}: ${segments.map(s => s.label + " " + s.pct + "%").join(", ")}`} className="donut-svg" viewBox="0 0 160 160" width="150" height="150">
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="12"
            />
            {(() => {
              let currentOffset = 0
              return segments.map((seg, idx) => {
                const segPct = Math.min(1, seg.value / totalAssets)
                const strokeDash = segPct * circumference
                const dashArray = `${strokeDash} ${circumference - strokeDash}`
                const dashOffset = -currentOffset
                currentOffset += strokeDash
                return (
                  <motion.circle
                    key={seg.label}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.stroke}
                    strokeWidth="12"
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{ strokeDasharray: dashArray }}
                    transition={{ duration: 0.7, delay: 0.12 + idx * 0.08, ease: EASE_OUT }}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                    className="donut-arc"
                    style={{ transform: "rotate(-90deg)", transformOrigin: "80px 80px" }}
                  />
                )
              })
            })()}
            <g aria-hidden="true" stroke="var(--text-muted)" strokeWidth="1">
              {Array.from({length:20},(_,i)=><line key={i} x1="80" x2="80" y1={i%5===0?10:13} y2="17" transform={`rotate(${i*18} 80 80)`}/>)}
            </g>
            <text x="80" y="76" textAnchor="middle" className="donut-center-value tabular-nums">
              ${totalAssets}M
            </text>
            <text x="80" y="94" textAnchor="middle" className="donut-center-label">
              Total assets
            </text>
          </svg>
        </div>
        <div className="donut-legend">
          {segments.map((seg) => (
            <div className="donut-legend-item" key={seg.label}>
              <div className="legend-marker-col">
                <span className="legend-dot" style={{ background: seg.stroke }} />
              </div>
              <div className="legend-text-col">
                <span className="legend-label">{seg.label}</span>
                <span className="legend-val tabular-nums">${seg.value}M <small>({seg.pct}%)</small></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Performance Chart (Year comparison or 5-Year Trend) ────────────────────── */

/* ─── Financial Indicators (Lower Left) ──────────────────────────────────────── */

function FinancialIndicators({ period }: { period: Period }) {
  const current = financialData[period]
  const priorPeriod = getPriorPeriod(period)
  const prior = priorPeriod ? financialData[priorPeriod] : undefined

  const currentRatio = current.currentAssets / current.currentLiabilities
  const debtToEquity = current.interestBearingDebt / current.equity
  const marginDiff = prior ? current.margin - prior.margin : undefined
  const revGrowth = prior
    ? ((current.revenue - prior.revenue) / prior.revenue) * 100
    : undefined

  return (
    <div className="indicators-panel surface">
      <h2>Financial indicators</h2>
      <div className="indicator-row">
        <span className="indicator-label">Net profit margin</span>
        <span
          className={`indicator-value tabular-nums ${
            marginDiff !== undefined && marginDiff < 0 ? "negative" : ""
          }`}
        >
          {current.margin.toFixed(1)}%
        </span>
        {prior ? (
          <span className="indicator-note">
            vs {prior.margin.toFixed(1)}% in {priorPeriod} (
            {marginDiff !== undefined && marginDiff >= 0 ? "+" : "−"}
            {marginDiff !== undefined ? Math.abs(marginDiff).toFixed(1) : "0.0"}{" "}
            pp)
          </span>
        ) : (
          <span className="indicator-note">Prior year unavailable</span>
        )}
      </div>
      <div className="indicator-row">
        <span className="indicator-label">Current ratio</span>
        <span className="indicator-value tabular-nums">
          {currentRatio.toFixed(2)}×
        </span>
        {prior ? (
          <span className="indicator-note">
            vs {(prior.currentAssets / prior.currentLiabilities).toFixed(2)}× in{" "}
            {priorPeriod}
          </span>
        ) : (
          <span className="indicator-note">Prior year unavailable</span>
        )}
      </div>
      <div className="indicator-row">
        <span className="indicator-label">Revenue growth</span>
        {revGrowth !== undefined ? (
          <span
            className={`indicator-value tabular-nums ${
              revGrowth >= 0 ? "positive" : "negative"
            }`}
          >
            {revGrowth >= 0 ? "+" : ""}
            {revGrowth.toFixed(1)}%
          </span>
        ) : (
          <span className="indicator-value muted">—</span>
        )}
        {prior ? (
          <span className="indicator-note">vs {priorPeriod}</span>
        ) : (
          <span className="indicator-note">Prior year unavailable</span>
        )}
      </div>
      <div className="indicator-row">
        <span className="indicator-label">Debt-to-equity</span>
        <span className="indicator-value tabular-nums">
          {debtToEquity.toFixed(2)}×
        </span>
        <span className="indicator-note">
          ${current.interestBearingDebt}M debt / ${current.equity}M equity
        </span>
      </div>
    </div>
  )
}

/* ─── Sample Documents (Lower Right) ────────────────────────────────────────── */

function SampleDocuments({
  onNavigate,
}: {
  onNavigate: (page: ActivePage) => void
}) {
  const rows = [
    { name: "Northstar_Annual_Report_FY2024.pdf", year: "FY2024" },
    { name: "Northstar_Annual_Report_FY2023.pdf", year: "FY2023" },
  ]

  return (
    <div className="docs-sample-panel surface">
      <h2>Sample documents</h2>
      {rows.map((row) => (
        <div className="sample-doc-row" key={row.name}>
          <span className="sample-doc-name">{row.name}</span>
          <span className="sample-doc-year">{row.year}</span>
          <span className="sample-doc-status">Sample record</span>
        </div>
      ))}
      <div className="sample-docs-footer">
        <p>Illustrative records only; no PDF files are attached.</p>
        <button
          className="open-docs-link"
          onClick={() => onNavigate("documents")}
          type="button"
        >
          <Icon name="externalLink" size={13} />
          <span>Open Documents</span>
        </button>
      </div>
    </div>
  )
}

/* ─── Settings Panel with Appearance, Accessibility, Data, and About ─────────── */

type SettingsTab = "appearance" | "accessibility" | "data" | "about"

interface SettingsPanelProps {
  preferences: UserPreferences
  deviceReducedMotion: boolean
  onUpdatePreferences: (updates: Partial<UserPreferences>) => void
  onResetPreferences: () => void
  onNavigate: (route: ActivePage) => void
  onClose: () => void
}

function SettingsPanel({
  preferences,
  deviceReducedMotion,
  onUpdatePreferences,
  onResetPreferences,
  onNavigate,
  onClose,
}: SettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("appearance")
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const panelRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const panel=panelRef.current
    panel?.showModal()
    return ()=>panel?.close()
  }, [])

  const appearanceOptions: {
    key: Appearance
    label: string
    icon: IconName
    detail: string
  }[] = [
    {
      key: "light",
      label: "Light",
      icon: "sun",
      detail: "Parchment and navy",
    },
    {
      key: "dark",
      label: "Dark",
      icon: "moon",
      detail: "Midnight navy",
    },
    {
      key: "system",
      label: "System",
      icon: "system",
      detail: "Match device preferences",
    },
  ]

  const layoutOptions: {
    key: NavLayout
    label: string
    icon: IconName
    detail: string
  }[] = [
    {
      key: "sidebar",
      label: "Sidebar",
      icon: "overview",
      detail: "Compact vertical icon rail (default)",
    },
    {
      key: "topbar",
      label: "Top bar",
      icon: "menu",
      detail: "Horizontal labeled navigation",
    },
  ]

  const densityOptions: {
    key: Density
    label: string
    detail: string
  }[] = [
    {
      key: "comfortable",
      label: "Comfortable",
      detail: "Generous breathing room and spacing (default)",
    },
    {
      key: "compact",
      label: "Compact",
      detail: "Denser tables, cards, and data views",
    },
  ]

  const textSizeOptions: {
    key: TextSize
    label: string
    detail: string
  }[] = [
    {
      key: "default",
      label: "Default",
      detail: "Standard proportional typography (default)",
    },
    {
      key: "large",
      label: "Larger (+18%)",
      detail: "Enhanced legibility across cards and tables",
    },
  ]

  return (
    <div className="settings-layer">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="settings-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.dialog
        initial={{ opacity: 0, x: 24, scale: 0.98 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 24, scale: 0.98 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        onClick={event=>{if(event.target!==event.currentTarget)return;const box=event.currentTarget.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)onClose()}}
        onCancel={event=>{event.preventDefault();onClose()}}
        aria-labelledby="settings-title"
        aria-modal="true"
        className="settings-panel surface"
        ref={panelRef}
        role="dialog"
      >
        <div className="settings-header">
          <div>
            <span>Preferences</span>
            <h2 id="settings-title">Settings</h2>
          </div>
          <Button
            aria-label="Close settings"
            className="close-button"
            onClick={onClose}
          >
            <Icon name="close" />
          </Button>
        </div>

        {/* Tab Navigation */}
        <div className="settings-tabs-nav" onKeyDown={groupKeys} role="tablist" aria-label="Settings categories">
          {(
            [
              ["appearance", "Appearance"],
              ["accessibility", "Accessibility"],
              ["data", "Data & Privacy"],
              ["about", "About"],
            ] as const
          ).map(([tabKey, tabLabel]) => {
            const active = activeTab === tabKey
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                className={`settings-tab-btn ${active ? "active" : ""}`}
                onClick={() => setActiveTab(tabKey)}
              >
                <span>{tabLabel}</span>
                {active && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="settings-tab-underline"
                    className="motion-tab-underline"
                    transition={SPRING}
                  />
                )}
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTab} {...tabTransition} className="settings-tab-content">
            {/* TAB 1: APPEARANCE */}
            {activeTab === "appearance" && (
              <>
                {/* Theme */}
                <div className="settings-section">
              <h3>Theme</h3>
              <p>Choose the interface theme for this browser.</p>
              <div
                aria-label="Theme preference"
                className="appearance-options"
                onKeyDown={groupKeys} role="radiogroup"
              >
                {appearanceOptions.map((option) => (
                  <Button
                    aria-checked={preferences.appearance === option.key} tabIndex={preferences.appearance === option.key ? 0 : -1}
                    className={`appearance-option ${
                      preferences.appearance === option.key ? "selected" : ""
                    }`}
                    key={option.key}
                    onClick={() => onUpdatePreferences({ appearance: option.key })}
                    role="radio"
                  >
                    <span className="appearance-icon">
                      <Icon name={option.icon} />
                    </span>
                    <span className="appearance-copy">
                      <strong>{option.label}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <span className="radio-mark">
                      {preferences.appearance === option.key && <Icon name="check" size={13} />}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Layout */}
            <div className="settings-section">
              <h3>Desktop Navigation</h3>
              <p>Choose desktop navigation position.</p>
              <div
                aria-label="Navigation position"
                className="appearance-options"
                onKeyDown={groupKeys} role="radiogroup"
              >
                {layoutOptions.map((option) => (
                  <Button
                    aria-checked={preferences.navLayout === option.key} tabIndex={preferences.navLayout === option.key ? 0 : -1}
                    className={`appearance-option ${
                      preferences.navLayout === option.key ? "selected" : ""
                    }`}
                    key={option.key}
                    onClick={() => onUpdatePreferences({ navLayout: option.key })}
                    role="radio"
                  >
                    <span className="appearance-icon">
                      <Icon name={option.icon} />
                    </span>
                    <span className="appearance-copy">
                      <strong>{option.label}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <span className="radio-mark">
                      {preferences.navLayout === option.key && <Icon name="check" size={13} />}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Density */}
            <div className="settings-section">
              <h3>Interface Density</h3>
              <p>Adjust padding, row heights, and layout compactness.</p>
              <div
                aria-label="Interface density"
                className="appearance-options"
                onKeyDown={groupKeys} role="radiogroup"
              >
                {densityOptions.map((option) => (
                  <Button
                    aria-checked={preferences.density === option.key} tabIndex={preferences.density === option.key ? 0 : -1}
                    className={`appearance-option ${
                      preferences.density === option.key ? "selected" : ""
                    }`}
                    key={option.key}
                    onClick={() => onUpdatePreferences({ density: option.key })}
                    role="radio"
                  >
                    <span className="appearance-copy">
                      <strong>{option.label}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <span className="radio-mark">
                      {preferences.density === option.key && <Icon name="check" size={13} />}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Text Scaling */}
            <div className="settings-section">
              <h3>Text Size</h3>
              <p>Scale interface typography for enhanced comfort.</p>
              <div
                aria-label="Text size"
                className="appearance-options"
                onKeyDown={groupKeys} role="radiogroup"
              >
                {textSizeOptions.map((option) => (
                  <Button
                    aria-checked={preferences.textSize === option.key} tabIndex={preferences.textSize === option.key ? 0 : -1}
                    className={`appearance-option ${
                      preferences.textSize === option.key ? "selected" : ""
                    }`}
                    key={option.key}
                    onClick={() => onUpdatePreferences({ textSize: option.key })}
                    role="radio"
                  >
                    <span className="appearance-copy">
                      <strong>{option.label}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <span className="radio-mark">
                      {preferences.textSize === option.key && <Icon name="check" size={13} />}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: ACCESSIBILITY */}
        {activeTab === "accessibility" && (
          <>
            <div className="settings-section">
              <h3>Motion & Display Comfort</h3>
              <p>Fine-tune motion dynamics, glass transparency, and contrast.</p>

              {/* Reduced Motion */}
              <div className="settings-toggle-row">
                <div className="toggle-info">
                  <strong>Reduce motion</strong>
                  <small>
                    Minimize transitions, numerical count-ups, and scroll-driven presentations.
                  </small>
                  {deviceReducedMotion && (
                    <span className="device-active-badge">
                      Active via device settings (system preference)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.reducedMotion || deviceReducedMotion}
                  aria-label="Reduce motion"
                  className="switch-button"
                  onClick={() =>
                    onUpdatePreferences({ reducedMotion: !preferences.reducedMotion })
                  }
                >
                  <span className="switch-thumb" />
                </button>
              </div>
              {deviceReducedMotion && (
                <div className="settings-info-card" style={{ marginTop: 8 }}>
                  <p>
                    Your operating system has requested reduced motion. FinSight AI honors your device preference even if the app switch is turned off.
                  </p>
                </div>
              )}

              {/* Reduced Transparency */}
              <div className="settings-toggle-row">
                <div className="toggle-info">
                  <strong>Reduce transparency</strong>
                  <small>
                    Disable backdrop blur and replace translucent glass with solid opaque panels.
                  </small>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.reducedTransparency}
                  aria-label="Reduce transparency"
                  className="switch-button"
                  onClick={() =>
                    onUpdatePreferences({
                      reducedTransparency: !preferences.reducedTransparency,
                    })
                  }
                >
                  <span className="switch-thumb" />
                </button>
              </div>

              {/* High Contrast */}
              <div className="settings-toggle-row">
                <div className="toggle-info">
                  <strong>Higher contrast</strong>
                  <small>
                    Strengthen borders, deepen text contrast, and enhance keyboard focus indicators.
                  </small>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.highContrast}
                  aria-label="Higher contrast"
                  className="switch-button"
                  onClick={() =>
                    onUpdatePreferences({
                      highContrast: !preferences.highContrast,
                    })
                  }
                >
                  <span className="switch-thumb" />
                </button>
              </div>
            </div>
          </>
        )}

        {/* TAB 3: DATA & PRIVACY */}
        {activeTab === "data" && (
          <>
            <div className="settings-section">
              <h3>Storage & Privacy</h3>
              <p>Understand how FinSight AI stores configuration and handles financial files.</p>

              <div className="settings-info-card">
                <strong>Local Storage Key</strong>
                <p>
                  Theme, layout, density, typography scaling, and accessibility preferences are saved strictly in your browser local storage (<code>finsight-preferences-v2</code>). No tracking cookies or telemetry exist.
                </p>
              </div>

              <div className="settings-info-card">
                <strong>In-Memory Session Documents</strong>
                <p>
                  Any PDF files selected on the Documents page remain exclusively in volatile browser memory for the active session. FinSight AI runs client-side and never uploads or persists your private financial documents to an external server.
                </p>
              </div>

              <div className="settings-section" style={{ marginTop: 20 }}>
                <h3>Reset Preferences</h3>
                <p>Restore default layout, theme, density, and accessibility settings.</p>

                {!showResetConfirm ? (
                  <Button
                    className="secondary"
                    style={{ marginTop: 8 }}
                    onClick={() => setShowResetConfirm(true)}
                  >
                    Reset all preferences to defaults
                  </Button>
                ) : (
                  <div className="reset-confirm-box">
                    <p>
                      Are you sure you want to restore default preferences? Your active session documents and local files will NOT be deleted.
                    </p>
                    <div className="reset-confirm-actions">
                      <button
                        type="button"
                        className="btn-danger-confirm button"
                        onClick={() => {
                          onResetPreferences()
                          setShowResetConfirm(false)
                        }}
                      >
                        Yes, reset preferences
                      </button>
                      <button
                        type="button"
                        className="btn-cancel-reset button"
                        onClick={() => setShowResetConfirm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB 4: ABOUT */}
        {activeTab === "about" && (
          <>
            <div className="settings-section">
              <h3>FinSight AI · Glass Ledger</h3>
              <p>Financial document intelligence and interactive ratio verification prototype.</p>

              <div className="settings-info-card">
                <strong>Fictional Benchmark Dataset</strong>
                <p>
                  The workspace starts with the Northstar sample. A PDF with extracted table rows becomes the active data source.
                </p>
              </div>

              <div className="settings-info-card">
                <strong>Prototype Scope vs Production Roadmap</strong>
                <p>
                  This client-side prototype demonstrates UI ergonomics, liquid-glass materials, accessible multi-year statements, deterministic ratio cross-checks, and local PDF text and table extraction. Use the workspace data selector to revisit a report or the sample.
                </p>
              </div>

              <div style={{ marginTop: 16 }}>
                <Button
                  className="primary"
                  onClick={() => {
                    onNavigate("analysis")
                    onClose()
                  }}
                >
                  <Icon name="analysis" size={14} />
                  <span>View Financial Analysis & Methodology</span>
                </Button>
              </div>
            </div>
          </>
        )}
          </motion.div>
        </AnimatePresence>

        <p className="settings-footnote">FinSight AI · Glass Ledger Prototype</p>
      </motion.dialog>
    </div>
  )
}

/* ─── State Persistence Keys ────────────────────────────────────────────────── */

const PREFERENCES_STORAGE_KEY = "finsight-preferences-v2"
const APPEARANCE_KEY = "finsight-appearance"
const REDESIGN_KEY = "finsight-lavender-v2"
const NAV_LAYOUT_KEY = "finsight-nav-layout"

const DEFAULT_PREFERENCES: UserPreferences = {
  appearance: "dark",
  navLayout: "sidebar",
  density: "comfortable",
  textSize: "default",
  reducedMotion: false,
  reducedTransparency: false,
  highContrast: false,
}

function getInitialPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>
      return {
        appearance:
          parsed.appearance === "dark" ||
          parsed.appearance === "light" ||
          parsed.appearance === "system"
            ? parsed.appearance
            : DEFAULT_PREFERENCES.appearance,
        navLayout:
          parsed.navLayout === "sidebar" || parsed.navLayout === "topbar"
            ? parsed.navLayout
            : DEFAULT_PREFERENCES.navLayout,
        density:
          parsed.density === "compact" || parsed.density === "comfortable"
            ? parsed.density
            : DEFAULT_PREFERENCES.density,
        textSize:
          parsed.textSize === "large" || parsed.textSize === "default"
            ? parsed.textSize
            : DEFAULT_PREFERENCES.textSize,
        reducedMotion: Boolean(parsed.reducedMotion),
        reducedTransparency: Boolean(parsed.reducedTransparency),
        highContrast: Boolean(parsed.highContrast),
      }
    }
    // Migration fallback from older keys if present
    const legacyAppearance = window.localStorage.getItem(APPEARANCE_KEY)
    const legacyNav = window.localStorage.getItem(NAV_LAYOUT_KEY)
    return {
      ...DEFAULT_PREFERENCES,
      appearance:
        legacyAppearance === "dark" ||
        legacyAppearance === "light" ||
        legacyAppearance === "system"
          ? legacyAppearance
          : DEFAULT_PREFERENCES.appearance,
      navLayout:
        legacyNav === "sidebar" || legacyNav === "topbar"
          ? legacyNav
          : DEFAULT_PREFERENCES.navLayout,
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

function getRouteFromHash(): AppRoute {
  const route = window.location.hash.split("?")[0].replace(/^#\/?/, "")
  if (
    route === "overview" ||
    route === "documents" ||
    route === "analysis" ||
    route === "risks" ||
    route === "assistant"
  ) {
    return route
  }
  return "landing"
}

/* ─── Main App Component ─────────────────────────────────────────────────────── */

export default function App() {
  const [period, setPeriod] = useState<Period>("FY2024")
  const [destinationFocus, setDestinationFocus] = useState(() => new URLSearchParams(window.location.hash.split("?")[1]).get("focus") ?? "")
  const [metric, setMetric] = useState<Metric>("revenue")
  const [preferences, setPreferences] = useState<UserPreferences>(getInitialPreferences)
  const [deviceReducedMotion, setDeviceReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
  })
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    return window.matchMedia("(prefers-color-scheme: dark)").matches
  })
  const [aboutDataOpen, setAboutDataOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [route, setRoute] = useState<AppRoute>(getRouteFromHash)
  const activePage: ActivePage = route === "landing" ? "overview" : route
  const settingsTriggerRef = useRef<HTMLButtonElement>(null)

  // Document list state kept in shared state above page
  const [documents, setDocuments] = useState<LocalDocument[]>([])
  const [chosenSource, setChosenSource] = useState<string | null>(null)
  const [uploadedPeriodByDoc, setUploadedPeriodByDoc] = useState<Record<string, string>>({})
  const [uploadedMeasureByDoc, setUploadedMeasureByDoc] = useState<Record<string, number>>({})
  const readyReports = documents.filter(doc => doc.pages?.some(page => page.rows.length > 0))
  const activeReport = chosenSource === "sample" ? undefined :
    readyReports.find(doc => doc.id === chosenSource) ?? readyReports[0]
  const activeReportPeriods = activeReport?.pages ? getReportPeriods(activeReport.pages) : []
  const currentUploadedPeriod = activeReport
    ? (uploadedPeriodByDoc[activeReport.id] && activeReportPeriods.includes(uploadedPeriodByDoc[activeReport.id])
        ? uploadedPeriodByDoc[activeReport.id]
        : activeReportPeriods[0] ?? "")
    : ""
  const currentUploadedMeasure = activeReport ? (uploadedMeasureByDoc[activeReport.id] ?? 0) : 0
  const latestUpload = useRef<string | null>(null)
  const readers = useRef(new Map<string, AbortController>())
  const pendingRouteFocus = useRef(false)

  const focusIncomingHeading = (def?: unknown) => {
    if (!pendingRouteFocus.current) return
    if (def && typeof def === "object" && "opacity" in def && (def as { opacity?: number }).opacity === 0) {
      return
    }
    pendingRouteFocus.current = false
    const heading = document.querySelector<HTMLElement>("main h1")
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  }

  const switchSource = (nextId: string) => {
    latestUpload.current = null
    const prevPeriod = activeReport ? currentUploadedPeriod : period
    setChosenSource(nextId)
    if (nextId === "sample") {
      if (PERIODS_NEWEST_FIRST.includes(prevPeriod as Period)) {
        setPeriod(prevPeriod as Period)
      }
      return
    }
    const targetDoc = readyReports.find(doc => doc.id === nextId)
    if (targetDoc?.pages) {
      const nextPeriods = getReportPeriods(targetDoc.pages)
      const resolved = prevPeriod && nextPeriods.includes(prevPeriod) ? prevPeriod : (nextPeriods[0] ?? "")
      if (resolved) {
        setUploadedPeriodByDoc(prev => ({ ...prev, [nextId]: resolved }))
      }
    }
  }

  useEffect(() => {
    const syncRoute = () => {
      const query = new URLSearchParams(window.location.hash.split("?")[1])
      setDestinationFocus(query.get("focus") ?? "")
      const year = query.get("year") as Period
      if (PERIODS_NEWEST_FIRST.includes(year)) setPeriod(year)
      setRoute(getRouteFromHash())
      const metricParam = query.get("metric")
      if (metricParam === "income" || metricParam === "cashFlow" || metricParam === "revenue") setMetric(metricParam)
      if (window.location.hash.startsWith("#/")) {
        window.scrollTo({ top: 0, behavior: "auto" })
        if (!query.get("focus") || getRouteFromHash() !== "analysis") {
          pendingRouteFocus.current = true
        }
      }
    }
    syncRoute()
    window.addEventListener("hashchange", syncRoute)
    return () => window.removeEventListener("hashchange", syncRoute)
  }, [])

  // Media query listeners for device preference changes
  useEffect(() => {
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)")
    const handleMotionChange = (e: MediaQueryListEvent) => setDeviceReducedMotion(e.matches)
    motionMedia.addEventListener("change", handleMotionChange)

    const colorMedia = window.matchMedia("(prefers-color-scheme: dark)")
    const handleColorChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches)
    colorMedia.addEventListener("change", handleColorChange)

    return () => {
      motionMedia.removeEventListener("change", handleMotionChange)
      colorMedia.removeEventListener("change", handleColorChange)
    }
  }, [])

  const effectiveTheme =
    preferences.appearance === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : preferences.appearance

  const effectiveReducedMotion = deviceReducedMotion || preferences.reducedMotion

  // Synchronize design token data attributes on root DOM element
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-theme", effectiveTheme)
    root.setAttribute("data-nav", preferences.navLayout)
    root.setAttribute("data-density", preferences.density)
    root.setAttribute("data-text-size", preferences.textSize)
    root.setAttribute("data-motion", effectiveReducedMotion ? "reduced" : "normal")
    root.setAttribute("data-transparency", preferences.reducedTransparency ? "reduced" : "normal")
    root.setAttribute("data-contrast", preferences.highContrast ? "high" : "normal")

    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      // Storage fallback
    }
  }, [preferences, effectiveTheme, effectiveReducedMotion])

  // Body panel open lock
  useEffect(() => {
    document.body.classList.toggle("panel-open", settingsOpen)
    return () => document.body.classList.remove("panel-open")
  }, [settingsOpen])

  useEffect(() => {
    const active = readers.current
    return () => { for (const reader of active.values()) reader.abort() }
  }, [])

  const navigate = (destination: AppRoute) => {
    const nextHash = destination === "landing" ? "#/" : `#/${destination}?year=${period}&metric=${metric}`
    if (window.location.hash === nextHash) {
      setRoute(destination)
      window.scrollTo({ top: 0, behavior: effectiveReducedMotion ? "auto" : "smooth" })
      return
    }
    window.location.hash = nextHash
  }

  function updateSelection(year:Period, nextMetric:Metric) {
    const [path,search]=window.location.hash.split("?")
    const params=new URLSearchParams(search)
    params.set("year",year)
    params.set("metric",nextMetric)
    history.replaceState(null,"",path+"?"+params)
    setPeriod(year)
    setMetric(nextMetric)
  }
  const selectYear=(year:Period)=>updateSelection(year,metric)
  const selectMetric=(value:Metric)=>updateSelection(period,value)

  const handleUpdatePreferences = (updates: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }))
  }

  const handleResetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES)
  }

  const openSettings = (trigger: HTMLButtonElement) => {
    settingsTriggerRef.current = trigger
    setSettingsOpen(true)
  }

  const closeSettings = () => {
    setSettingsOpen(false)
    window.requestAnimationFrame(() => settingsTriggerRef.current?.focus())
  }

  // Document management handlers
  const handleAddDocument = (file: File): AddDocumentResult => {
    const isDuplicate = documents.some(
      (d) =>
        d.file.name === file.name &&
        d.file.size === file.size &&
        d.file.lastModified === file.lastModified,
    )
    if (isDuplicate) {
      return { ok: false, error: "This file is already in your list." }
    }

    const newDoc: LocalDocument = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      name: file.name,
      size: file.size,
      addedAt: new Date(),
      status: "reading",
      progress: 0,
    }

    setDocuments((prev) => [newDoc, ...prev])
    latestUpload.current = newDoc.id
    const controller = new AbortController()
    readers.current.set(newDoc.id, controller)
    const update = (patch: Partial<LocalDocument>) => {
      if (!controller.signal.aborted) {
        setDocuments(prev => prev.map(doc => doc.id === newDoc.id ? { ...doc, ...patch } : doc))
      }
    }
    void readReport(file, controller.signal, progress => update({ progress }))
      .then(pages => {
        update({ status: "done", pages })
        if (!controller.signal.aborted && latestUpload.current === newDoc.id && pages.some(page => page.rows.length)) setChosenSource(newDoc.id)
      })
      .catch(error => update({ status: "error", error: error?.name === "PasswordException"
        ? "This PDF requires a password. Choose an unlocked copy."
        : "This PDF could not be read. Try opening it in a PDF reader and exporting a fresh copy." }))
      .finally(() => readers.current.delete(newDoc.id))
    return { ok: true }
  }

  const handleRemoveDocument = (id: string) => {
    readers.current.get(id)?.abort()
    setDocuments(prev => prev.filter(doc => doc.id !== id))
  }

  const current = financialData[period]
  const priorPeriod = getPriorPeriod(period)
  const previous = priorPeriod ? financialData[priorPeriod] : undefined
  const comparison = (value: number, prior: number) =>
    ((value - prior) / prior) * 100
  const hasComparison = Boolean(previous)

  if (route === "landing") {
    return <LandingPage onExplore={() => { latestUpload.current = null; setChosenSource("sample"); navigate("overview") }} onUpload={() => navigate("documents")} isReducedMotion={effectiveReducedMotion} />
  }

  return (
    <MotionConfig reducedMotion={effectiveReducedMotion ? "always" : "user"}>
    <div
      className={`app-shell ${
        preferences.navLayout === "sidebar" ? "layout-sidebar" : "layout-topbar"
      }`}
    >
      <a href="#main-content" className="skip-link" onClick={event => {event.preventDefault(); document.getElementById("main-content")?.focus()}}>
        Skip to main content
      </a>

      {/* Desktop Layout 1: Sidebar (Rendered ONLY when navLayout is sidebar) */}
      {preferences.navLayout === "sidebar" && (
        <Sidebar
          activePage={activePage}
          onLanding={() => navigate("landing")}
          onNavigate={navigate}
          onSettings={openSettings}
        />
      )}

      <div className="main-area">
        {/* Desktop Layout 2: Top Bar (Rendered ONLY when navLayout is topbar) */}
        {preferences.navLayout === "topbar" && (
          <TopBarNav
            activePage={activePage}
            onLanding={() => navigate("landing")}
            onNavigate={navigate}
            onSettings={openSettings}
          />
        )}

        {/* Mobile Top Bar (Visible ONLY on mobile screens <= 880px) */}
        <MobileTopBar
          onMenu={() => setMenuOpen(true)}
          onSettings={openSettings}
        />

        {/* Accessible Mobile Drawer */}
        <MobileDrawer
          activePage={activePage}
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
          onLanding={() => navigate("landing")}
          onNavigate={navigate}
          onSettings={openSettings}
        />

        <main id="main-content" tabIndex={-1} className="page-content">
          <div className="workspace-toolbar">
          {readyReports.length === 0 && <span className="workspace-source-note"><Icon name="document" size={15} />Northstar sample</span>}
          {readyReports.length > 0 && <label className="report-source">Workspace data
            <select value={activeReport?.id ?? "sample"} onChange={event => switchSource(event.target.value)}>
              {readyReports.map(doc => <option key={doc.id} value={doc.id}>{doc.name}</option>)}
              <option value="sample">Northstar sample dataset</option>
            </select>
          </label>}
          <div className="workspace-tools">
            {!activeReport && <WorkspaceSearch period={period} />}
            {activePage !== "documents" && <button type="button" className="button report-action" onClick={() => navigate("documents")}><Icon name="document" size={15} />Add PDF</button>}
          </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              className="route-stage"
              key={activeReport?.pages && activePage !== "documents" ? `report-${activeReport.id}-${activePage}` : activePage}
              onAnimationComplete={focusIncomingHeading}
              {...pageTransition}
            >
              {activePage === "documents" ? (
                <DocumentsPage
                  onViewReport={id => { switchSource(id); navigate("overview") }}
                  documents={documents}
                  onAddDocument={handleAddDocument}
                  onBack={() => navigate("overview")}
                  onRemoveDocument={handleRemoveDocument}
                />
              ) : activeReport?.pages ? (
                <UploadedWorkspace
                  onAnalysis={() => navigate("analysis")}
                  key={activeReport.id}
                  name={activeReport.name}
                  pages={activeReport.pages}
                  view={activePage}
                  period={currentUploadedPeriod}
                  onPeriodChange={(next) => setUploadedPeriodByDoc(prev => ({ ...prev, [activeReport.id]: next }))}
                  selectedMeasure={currentUploadedMeasure}
                  onSelectMeasure={(idx) => setUploadedMeasureByDoc(prev => ({ ...prev, [activeReport.id]: idx }))}
                />
              ) : activePage === "analysis" ? (
                <AnalysisPage
                  focus={destinationFocus} chartMetric={metric} setChartMetric={selectMetric}
                  onNavigate={navigate}
                  onPeriodChange={selectYear}
                  selectedPeriod={period}
                />
              ) : activePage === "risks" ? (
                <RisksPage
                  metric={metric} focus={destinationFocus}
                  onNavigate={navigate}
                  onPeriodChange={selectYear}
                  selectedPeriod={period}
                />
              ) : activePage === "assistant" ? (
                <AssistantPage period={period} />
              ) : (
                <>
                  <div className="page-heading-row">
                    <div>
                      <h1>Overview</h1>
                      <p>Northstar Manufacturing · USD millions</p>
                    </div>
                    <div className="heading-controls">
                      <SlidingSelector
                        ariaLabel="Reporting period"
                        className="period-selector floating-pill-selector"
                        onChange={selectYear}
                        options={PERIODS_NEWEST_FIRST.map((p) => ({
                          key: p,
                          label: p,
                        }))}
                        value={period}
                      />
                      <span className="sample-badge">Sample data</span>
                      <button
                        type="button"
                        className="primary-cta-btn"
                        onClick={() => navigate("documents")}
                      >
                        Upload report
                      </button>
                    </div>
                  </div>

                  {/* Hero Overview Row: Entity Context Card + Wide Period Balance/Revenue Panel */}
                  <section className="overview-hero-row" aria-label="Primary financial summary">
                    <div className="hero-context-card surface">
                      <span className="hero-eyebrow">Active workspace</span>
                      <h2 className="hero-entity-title" title="Northstar Manufacturing Corp.">
                        Northstar Manufacturing Corp.
                      </h2>
                      <p className="hero-entity-meta">
                        {period} · GAAP benchmark (FY2020–FY2024)
                      </p>
                      <button
                        type="button"
                        className="hero-context-link"
                        onClick={() => navigate("documents")}
                      >
                        Browse documents →
                      </button>
                    </div>

                    <div className="hero-balance-panel surface">
                      <div className="hero-balance-top">
                        <div>
                          <span className="hero-eyebrow">Total revenue ({period})</span>
                          <div className="hero-balance-value tabular-nums">
                            ${current.revenue.toLocaleString("en-US")}M
                          </div>
                        </div>
                        {previous && (
                          <span
                            className={`hero-delta-pill ${
                              current.revenue >= previous.revenue ? "is-positive" : "is-negative"
                            }`}
                          >
                            {current.revenue >= previous.revenue ? "+" : ""}
                            {comparison(current.revenue, previous.revenue).toFixed(1)}% vs {priorPeriod}
                          </span>
                        )}
                      </div>
                      <div className="hero-sparkline-wrap" aria-hidden="true">
                        <svg viewBox="0 0 240 44" className="hero-sparkline" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="heroMintFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          {(() => {
                            const vals = (["FY2020", "FY2021", "FY2022", "FY2023", "FY2024"] as Period[]).map(
                              (p) => financialData[p].revenue,
                            )
                            const min = Math.min(...vals) * 0.92
                            const max = Math.max(...vals) * 1.04
                            const pts = vals.map((v, idx) => {
                              const x = (idx / (vals.length - 1)) * 240
                              const y = 40 - ((v - min) / (max - min || 1)) * 34
                              return `${x.toFixed(1)},${y.toFixed(1)}`
                            })
                            const linePath = `M ${pts.join(" L ")}`
                            const areaPath = `${linePath} L 240,44 L 0,44 Z`
                            return (
                              <>
                                <path d={areaPath} fill="url(#heroMintFill)" />
                                <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                              </>
                            )
                          })()}
                        </svg>
                      </div>
                    </div>
                  </section>


                  {/* Top Row: 4 Metric Cards Across */}
                  <div>
                    <FinancialSnapshot
                      comparison={comparison}
                      current={current}
                      hasComparison={hasComparison}
                      isReducedMotion={effectiveReducedMotion}
                      period={period}
                      priorPeriod={priorPeriod}
                    />
                  </div>

                  {previous && (
                    <motion.aside className="annual-brief" aria-label="Annual performance summary" {...panelEntrance(0.08)}>
                      <strong>{period} performance</strong>
                      <p>Revenue {current.revenue >= previous.revenue ? "rose" : "fell"} {Math.abs(comparison(current.revenue, previous.revenue)).toFixed(1)}% from {priorPeriod}.
                        {" "}Net profit margin {current.margin === previous.margin ? "held at" : current.margin > previous.margin ? "increased to" : "declined to"} {current.margin.toFixed(1)}%, with operating cash flow of ${current.cashFlow}M.</p>
                    <a className="statement-download" href={`#/analysis?year=${period}&focus=bridge`}>View earnings bridge →</a>
                    </motion.aside>
                  )}

                  {/* Main Content: Performance Trajectory + Capital Structure Donut */}
                  <div className="overview-main-grid">
                    <div className="overview-chart-col">
                      <FinancialBarChart onPeriod={selectYear}
                        metric={metric}
                        onMetric={selectMetric}
                        period={period}
                      />
                    </div>
                    <div className="overview-side-col">
                      <CapitalStructureDonut period={period} />
                    </div>
                  </div>

                  {/* Lower Row: Financial Indicators & Sample Documents */}
                  <motion.div className="lower-row" {...panelEntrance(0.2)}>
                    <FinancialIndicators period={period} />
                    <SampleDocuments onNavigate={navigate} />
                  </motion.div>

                  {/* Expandable About this Dataset Section */}
                  <div className="overview-about-data surface">
                    <button
                      type="button"
                      className="about-data-toggle"
                      onClick={() => setAboutDataOpen((prev) => !prev)}
                      aria-expanded={aboutDataOpen}
                    >
                      <span>About Northstar Manufacturing benchmark dataset</span>
                      <Icon name={aboutDataOpen ? "arrowUp" : "arrowDown"} size={14} />
                    </button>
                    <AnimatePresence initial={false}>
                      {aboutDataOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: EASE_OUT }}
                          style={{ overflow: "hidden" }}
                          className="about-data-body"
                        >
                          <p>
                            FinSight AI is currently populated with a curated 5-year benchmark dataset (FY2020–FY2024) representing Northstar Manufacturing Corp.
                          </p>
                          <ul>
                            <li><strong>Scope:</strong> Multi-year financial statements including Income Statement, Balance Sheet, and Cash Flow metrics.</li>
                            <li><strong>Fictional Baseline:</strong> All figures are strictly illustrative and not extracted from your uploaded documents.</li>
                            <li><strong>Methodology:</strong> Standardized GAAP formulations for Growth, Profitability, Liquidity, and Solvency ratios with real-time discrepancy verification.</li>
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="workspace-disclosure">{activeReport ? `Source: ${activeReport.name} · Extracted in this browser session` : SAMPLE_NOTICE}</footer>
      </div>

      <AnimatePresence>
        {settingsOpen && (
          <SettingsPanel
            key="settings-panel"
            deviceReducedMotion={deviceReducedMotion}
            onClose={closeSettings}
            onNavigate={navigate}
            onResetPreferences={handleResetPreferences}
            onUpdatePreferences={handleUpdatePreferences}
            preferences={preferences}
          />
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}
