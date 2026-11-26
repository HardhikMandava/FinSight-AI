import { useState, useEffect, useRef, type ReactNode } from "react"
import { motion } from "motion/react"
import { cardEntrance } from "../utils/motion"
function AnimatedNumber({
  value,
  digits,
  isReducedMotion = false,
}: {
  digits?: number
  value: number
  isReducedMotion?: boolean
}) {
  const [displayValue, setDisplayValue] = useState(value)

  const currentValue = useRef(value)

  useEffect(() => {
    const startValue = currentValue.current
    if (startValue === value) return
    const prefersReduced =
      isReducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-motion") === "reduced"

    if (prefersReduced) {
      currentValue.current = value
      setDisplayValue(value)
      return
    }

    const duration = 320
    let animationFrame = 0
    let startTime: number | null = null

    const animate = (time: number) => {
      if (startTime === null) startTime = time
      const progress = Math.min((time - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      currentValue.current = progress === 1 ? value : startValue + (value - startValue) * eased
      setDisplayValue(currentValue.current)
      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animate)
      }
    }

    animationFrame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [value, isReducedMotion])

  const hasDecimals = !Number.isInteger(value)
  return (
    <span
      aria-label={value.toLocaleString("en-US", {
        maximumFractionDigits: digits ?? 2,
      })}
      className="animated-number tabular-nums"
    >
      {displayValue.toLocaleString("en-US", {
        minimumFractionDigits: digits ?? (hasDecimals ? 2 : 0),
        maximumFractionDigits: digits ?? (hasDecimals ? 2 : 0),
      })}
    </span>
  )
}

export default function MetricTile({
  label,
  tone,
  value,
  prefix,
  suffix,
  digits,
  footer,
  reducedMotion,
  index,
}: {
  label: string
  tone: string
  value: number | string
  prefix?: string
  suffix?: string
  digits?: number
  footer: ReactNode
  reducedMotion?: boolean
  index: number
}) {
  return (
    <motion.article
      className={`overview-stat-card ${tone}`}
      {...cardEntrance(index)}
      whileHover={{ y: -2, scale: 1.01 }}
    >
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-icon-pill" />
      </div>
      <div className="stat-card-value tabular-nums">
        {prefix && <span className="stat-card-currency">{prefix}</span>}
        {typeof value === "number" ? (
          <AnimatedNumber
            value={value}
            digits={digits}
            isReducedMotion={reducedMotion}
          />
        ) : (
          value
        )}
        {suffix && <span className="stat-card-unit">{suffix}</span>}
      </div>
      <div className="stat-card-footer">{footer}</div>
    </motion.article>
  )
}
