import { Suspense, useEffect, useRef, useState, type ReactNode } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { ContactShadows, Html, OrbitControls, RoundedBox, useProgress } from "@react-three/drei"
import * as THREE from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import { financialData, PERIODS_CHRONOLOGICAL, type Period } from "../data/financialData"

export type FocusMetric = "all" | "revenue" | "income" | "cashFlow"

interface LedgerScene3DProps {
  selectedPeriod: Period
  onSelectPeriod: (period: Period) => void
  focusMetric: FocusMetric
  autoRotate: boolean
  isReducedMotion: boolean
  isMobile: boolean
  isDarkTheme: boolean
  paused?: boolean
  resetSignal: number
  fallback: ReactNode
}

function CanvasLoader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="r3f-loader-pill" role="status" aria-live="polite">
        <span className="r3f-loader-spinner" aria-hidden="true" />
        <span>Loading 3D ledger {progress > 0 ? `${progress.toFixed(0)}%` : "…"}</span>
      </div>
    </Html>
  )
}

interface PillarProps {
  position: [number, number, number]
  targetHeight: number
  color: string
  emissive: string
  highlighted: boolean
  dimmed: boolean
  isReducedMotion: boolean
  onClick: () => void
  onHover: (hovered: boolean) => void
}

function MetricPillar({
  position,
  targetHeight,
  color,
  emissive,
  highlighted,
  dimmed,
  isReducedMotion,
  onClick,
  onHover,
}: PillarProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const currentHeight = useRef(targetHeight)

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    if (isReducedMotion) {
      currentHeight.current = targetHeight
    } else {
      currentHeight.current = THREE.MathUtils.lerp(
        currentHeight.current,
        targetHeight,
        Math.min(1, delta * 7),
      )
    }
    const h = Math.max(0.08, currentHeight.current)
    mesh.scale.y = h
    mesh.position.y = h / 2 + 0.08
  })

  return (
    <RoundedBox
      ref={meshRef}
      args={[0.25, 1, 0.25]}
      radius={0.04}
      smoothness={4}
      position={[position[0], targetHeight / 2 + 0.08, position[2]]}
      scale={[1, targetHeight, 1]}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = "pointer"
        onHover(true)
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto"
        onHover(false)
      }}
    >
      <meshPhysicalMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={highlighted ? 0.36 : dimmed ? 0.02 : 0.12}
        roughness={0.14}
        metalness={0.18}
        transmission={0.22}
        transparent
        opacity={dimmed ? 0.36 : 0.96}
        clearcoat={1}
        clearcoatRoughness={0.08}
      />
    </RoundedBox>
  )
}

function LedgerSculpture({
  selectedPeriod,
  onSelectPeriod,
  focusMetric,
  autoRotate,
  isReducedMotion,
  isDarkTheme,
}: {
  selectedPeriod: Period
  onSelectPeriod: (period: Period) => void
  focusMetric: FocusMetric
  autoRotate: boolean
  isReducedMotion: boolean
  isDarkTheme: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [hoveredPeriod, setHoveredPeriod] = useState<Period | null>(null)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    if (autoRotate && !isReducedMotion && !hoveredPeriod) {
      groupRef.current.rotation.y += delta * 0.22
    }
  })

  const maxRevenue = 516
  const plinthColor = isDarkTheme ? "#112026" : "#e4edf3"
  const plinthInnerColor = isDarkTheme ? "#182c34" : "#f2f6f9"
  const trimColor = isDarkTheme ? "#52ab98" : "#2b6777"
  const ringColor = isDarkTheme ? "#52ab98" : "#2b6777"

  return (
    <group ref={groupRef} position={[0, -0.75, 0]}>
      {/* Main beveled ledger plinth */}
      <RoundedBox args={[4.45, 0.18, 2.25]} radius={0.07} smoothness={4} position={[0, -0.02, 0]}>
        <meshStandardMaterial
          color={plinthColor}
          roughness={0.32}
          metalness={0.28}
        />
      </RoundedBox>

      {/* Raised inner deck */}
      <RoundedBox args={[4.15, 0.04, 1.95]} radius={0.04} smoothness={3} position={[0, 0.07, 0]}>
        <meshStandardMaterial
          color={plinthInnerColor}
          roughness={0.26}
          metalness={0.22}
        />
      </RoundedBox>

      {/* Subtle seafoam accent rim */}
      <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.08, 2.13, 64]} />
        <meshBasicMaterial color={trimColor} transparent opacity={0.34} />
      </mesh>

      {/* 5-Year Financial Pillars */}
      {PERIODS_CHRONOLOGICAL.map((period, yearIndex) => {
        const data = financialData[period]
        const x = (yearIndex - 2) * 0.84
        const isSelected = period === selectedPeriod
        const isHovered = period === hoveredPeriod

        // Normalize pillar heights cleanly within 2.1 units
        const revH = (data.revenue / maxRevenue) * 2.05
        const incH = (data.income / maxRevenue) * 5.2 // scaled for clear visual contrast
        const cfH = (data.cashFlow / maxRevenue) * 4.4

        const revDim = focusMetric !== "all" && focusMetric !== "revenue"
        const incDim = focusMetric !== "all" && focusMetric !== "income"
        const cfDim = focusMetric !== "all" && focusMetric !== "cashFlow"

        return (
          <group key={period} position={[x, 0, 0]}>
            {/* Selected fiscal year glowing pedestal ring */}
            {isSelected && (
              <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.38, 0.44, 32]} />
                <meshBasicMaterial color={ringColor} transparent opacity={0.9} />
              </mesh>
            )}

            {/* Subtle pedestal pad per fiscal year */}
            <RoundedBox args={[0.62, 0.03, 0.96]} radius={0.015} smoothness={2} position={[0, 0.088, -0.06]}>
              <meshStandardMaterial
                color={isSelected ? (isDarkTheme ? "#213c46" : "#d6e4ec") : (isDarkTheme ? "#15262d" : "#eaf1f5")}
                roughness={0.35}
                metalness={0.2}
              />
            </RoundedBox>

            {/* Revenue Pillar (Seafoam #52ab98 / Deep Teal #2b6777) */}
            <MetricPillar
              position={[0, 0, -0.34]}
              targetHeight={revH}
              color={isDarkTheme ? "#52ab98" : "#2b6777"}
              emissive={isDarkTheme ? "#52ab98" : "#2b6777"}
              highlighted={isSelected || isHovered}
              dimmed={revDim}
              isReducedMotion={isReducedMotion}
              onClick={() => onSelectPeriod(period)}
              onHover={(h) => setHoveredPeriod(h ? period : null)}
            />

            {/* Net Income Pillar (Deep Teal #3b8ea5 / Seafoam #52ab98) */}
            <MetricPillar
              position={[-0.16, 0, 0.2]}
              targetHeight={incH}
              color={isDarkTheme ? "#3b8ea5" : "#52ab98"}
              emissive={isDarkTheme ? "#3b8ea5" : "#52ab98"}
              highlighted={isSelected || isHovered}
              dimmed={incDim}
              isReducedMotion={isReducedMotion}
              onClick={() => onSelectPeriod(period)}
              onHover={(h) => setHoveredPeriod(h ? period : null)}
            />

            {/* Operating Cash Flow Pillar (Soft Ice Blue #c8d8e4) */}
            <MetricPillar
              position={[0.16, 0, 0.2]}
              targetHeight={cfH}
              color={isDarkTheme ? "#c8d8e4" : "#8fb5cc"}
              emissive={isDarkTheme ? "#c8d8e4" : "#8fb5cc"}
              highlighted={isSelected || isHovered}
              dimmed={cfDim}
              isReducedMotion={isReducedMotion}
              onClick={() => onSelectPeriod(period)}
              onHover={(h) => setHoveredPeriod(h ? period : null)}
            />

            {/* Callout badge floating above selected year */}
            {isSelected && (
              <Html
                position={[0, revH + 0.45, -0.34]}
                center
                distanceFactor={7}
                zIndexRange={[10, 0]}
              >
                <div className="r3f-callout-badge tabular-nums">
                  <span>{period}</span>
                  <strong>${data.revenue}M</strong>
                </div>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}

function SceneControls({
  resetSignal,
  isReducedMotion,
}: {
  resetSignal: number
  isReducedMotion: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null)

  useEffect(() => {
    if (resetSignal === 0) return
    controlsRef.current?.reset()
  }, [resetSignal])

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      enableDamping={!isReducedMotion}
      dampingFactor={0.07}
      minPolarAngle={Math.PI / 4.5}
      maxPolarAngle={Math.PI / 2.15}
      rotateSpeed={0.65}
    />
  )
}

export default function LedgerScene3D({
  selectedPeriod,
  onSelectPeriod,
  focusMetric,
  autoRotate,
  isReducedMotion,
  isMobile,
  isDarkTheme,
  paused = false,
  resetSignal,
  fallback,
}: LedgerScene3DProps) {
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      dpr={isMobile || isReducedMotion ? 1 : [1, 1.5]}
      camera={{ position: [3.4, 2.5, 4.6], fov: 38 }}
      fallback={fallback}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={isDarkTheme ? 0.65 : 0.85} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={isDarkTheme ? 1.35 : 1.15}
        color="#ffffff"
      />
      <pointLight
        position={[-4, 3, -3]}
        intensity={0.95}
        color="#52ab98"
      />
      <pointLight
        position={[3, 2, 4]}
        intensity={0.55}
        color="#c8d8e4"
      />

      <Suspense fallback={<CanvasLoader />}>
        <LedgerSculpture
          selectedPeriod={selectedPeriod}
          onSelectPeriod={onSelectPeriod}
          focusMetric={focusMetric}
          autoRotate={autoRotate}
          isReducedMotion={isReducedMotion}
          isDarkTheme={isDarkTheme}
        />
        <ContactShadows
          position={[0, -0.85, 0]}
          opacity={isDarkTheme ? 0.45 : 0.22}
          scale={8}
          blur={2.4}
          far={3}
        />
        <SceneControls resetSignal={resetSignal} isReducedMotion={isReducedMotion} />
      </Suspense>
    </Canvas>
  )
}
