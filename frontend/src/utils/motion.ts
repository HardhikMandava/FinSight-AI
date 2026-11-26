export const SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 32,
}

export const EASE_OUT = [0.16, 1, 0.3, 1] as const

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.32, ease: EASE_OUT },
}

export const tabTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22, ease: EASE_OUT },
}

export const cardEntrance = (index = 0) => ({
  initial: { opacity: 0, y: 16, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.48, delay: index * 0.06, ease: EASE_OUT },
})

export const panelEntrance = (delay = 0.12) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.54, delay, ease: EASE_OUT },
})

export const rowEntrance = (index = 0, baseDelay = 0.08) => ({
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.34, delay: baseDelay + index * 0.04, ease: EASE_OUT },
})

export const scrollReveal = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 } as const,
  transition: { duration: 0.55, delay, ease: EASE_OUT },
})
