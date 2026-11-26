// React 19 ref cleanup disconnects the observer when a chart changes or unmounts.
export function revealChartWhenVisible(chart: Element | null) {
  if (!chart || typeof IntersectionObserver === "undefined") return
  chart.setAttribute("data-reveal", "waiting")
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      chart.setAttribute("data-reveal", "visible")
      observer.disconnect()
    }
  })
  observer.observe(chart)
  return () => observer.disconnect()
}
