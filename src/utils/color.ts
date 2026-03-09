import type { MoodBreakdown, MoodPoint } from '../types'

/** 7 sectors around the wheel (center = Neutral). Order: top = Sad, clockwise. */
export const WHEEL_SECTORS = [
  'Sad',
  'Angry',
  'Anxious',
  'Tired',
  'Calm',
  'Happy',
  'Excited',
] as const

export const WHEEL_COLORS: Record<(typeof WHEEL_SECTORS)[number], string> = {
  Sad: '#4D96FF',
  Angry: '#FF6B6B',
  Anxious: '#E8A838',
  Tired: '#9B9B9B',
  Calm: '#6BCB77',
  Happy: '#FFD93D',
  Excited: '#FF9F45',
}

const NEUTRAL_COLOR = '#C4C4C4'

/** Conic gradient for emotion wheel with blended boundaries (softer transitions). */
export function moodWheelConicGradientCss(): string {
  const n = WHEEL_SECTORS.length
  const colors = WHEEL_SECTORS.map((m) => WHEEL_COLORS[m])
  const stops: string[] = []
  for (let i = 0; i < n; i++) {
    const deg = (i / n) * 360
    stops.push(`${colors[i]} ${deg}deg`)
    const next = colors[(i + 1) % n]
    for (let j = 1; j <= 3; j++) {
      const t = j / 4
      const blend = lerpHex(colors[i], next, t)
      const blendDeg = ((i + j / 4) / n) * 360
      stops.push(`${blend} ${blendDeg}deg`)
    }
  }
  return `conic-gradient(from 0deg, ${stops.join(', ')})`
}

/** Full wheel background: radial fade from neutral center + blended conic. */
export function moodWheelGradientCss(): string {
  const conic = moodWheelConicGradientCss()
  const radial = `radial-gradient(circle at 50% 50%, ${NEUTRAL_COLOR} 0%, ${NEUTRAL_COLOR} 12%, rgba(196,196,196,0.6) 25%, transparent 52%)`
  return `${radial}, ${conic}`
}

/**
 * Gradient order: emotional continuum from low (0) to high (1).
 * Used for the slider and for interpolating color from position.
 */
export const MOOD_GRADIENT_ORDER = [
  'Sad',
  'Angry',
  'Anxious',
  'Tired',
  'Neutral',
  'Calm',
  'Happy',
  'Excited',
] as const

export const MOOD_GRADIENT_COLORS: readonly string[] = [
  '#4D96FF', // Sad
  '#FF6B6B', // Angry
  '#E8A838', // Anxious
  '#9B9B9B', // Tired
  '#C4C4C4', // Neutral
  '#6BCB77', // Calm
  '#FFD93D', // Happy
  '#FF9F45', // Excited
]

/** Parse hex #RRGGBB to [r,g,b] 0-255 */
function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** [r,g,b] to #RRGGBB */
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
}

/** Linear interpolate between two hex colors. t in [0,1]. */
function lerpHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  return rgbToHex(
    r1 + (r2 - r1) * t,
    g1 + (g2 - g1) * t,
    b1 + (b2 - b1) * t
  )
}

/** Get hex color at position t in [0, 1] along the mood gradient. */
export function colorAtPosition(t: number): string {
  const clamped = Math.max(0, Math.min(1, t))
  const n = MOOD_GRADIENT_COLORS.length
  const scaled = clamped * (n - 1)
  const i = Math.floor(scaled)
  const frac = scaled - i
  if (i >= n - 1) return MOOD_GRADIENT_COLORS[n - 1]
  return lerpHex(MOOD_GRADIENT_COLORS[i], MOOD_GRADIENT_COLORS[i + 1], frac)
}

/** Get CSS linear-gradient(...) for the slider track (left to right = 0 to 1). */
export function moodGradientCss(): string {
  const stops = MOOD_GRADIENT_COLORS.map((c, i) => `${c} ${(i / (MOOD_GRADIENT_COLORS.length - 1)) * 100}%`).join(', ')
  return `linear-gradient(to right, ${stops})`
}

/** Conic gradient for circular control: 0deg = top = position 0, clockwise to 1. */
export function moodConicGradientCss(): string {
  const n = MOOD_GRADIENT_COLORS.length
  const stops = MOOD_GRADIENT_COLORS.map((c, i) => `${c} ${(i / n) * 360}deg`).join(', ')
  return `conic-gradient(from 0deg, ${stops})`
}

/** Map position [0,1] to nearest mood label for display (e.g. in trends). */
export function positionToMoodLabel(t: number): string {
  const clamped = Math.max(0, Math.min(1, t))
  const n = MOOD_GRADIENT_ORDER.length
  const index = Math.round(clamped * (n - 1))
  return MOOD_GRADIENT_ORDER[Math.min(index, n - 1)]
}

/** Canonical hex color for a mood label (e.g. "Happy" → #FFD93D). Use so modal and calendar match the label. */
export function moodLabelToCanonicalColor(label: string): string {
  const i = MOOD_GRADIENT_ORDER.indexOf(label as (typeof MOOD_GRADIENT_ORDER)[number])
  if (i === -1) return MOOD_GRADIENT_COLORS[0]
  return MOOD_GRADIENT_COLORS[i]
}

/** Slightly darken a hex color for gradient variation. */
function darkenHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  return rgbToHex(
    Math.max(0, r - r * amount),
    Math.max(0, g - g * amount),
    Math.max(0, b - b * amount)
  )
}

/** Diagonal gradient (135deg) using the canonical color for the mood at this position. Keeps calendar in sync with the displayed label. */
export function diagonalGradientForPosition(position: number): string {
  const label = positionToMoodLabel(position)
  const canonical = moodLabelToCanonicalColor(label)
  const fromColor = darkenHex(canonical, 0.2)
  const toColor = canonical
  return `linear-gradient(135deg, ${fromColor}, ${toColor})`
}

/** Create a zero breakdown (all 0). */
export function emptyBreakdown(): MoodBreakdown {
  return MOOD_GRADIENT_ORDER.reduce((acc, m) => ({ ...acc, [m]: 0 }), {} as MoodBreakdown)
}

/** Convert slider position to a breakdown (100% in one or split between two adjacent moods). */
export function positionToBreakdown(position: number): MoodBreakdown {
  const breakdown = emptyBreakdown()
  const clamped = Math.max(0, Math.min(1, position))
  const n = MOOD_GRADIENT_ORDER.length
  const scaled = clamped * (n - 1)
  const i = Math.floor(scaled)
  const frac = scaled - i
  const moodA = MOOD_GRADIENT_ORDER[Math.min(i, n - 1)]
  const moodB = MOOD_GRADIENT_ORDER[Math.min(i + 1, n - 1)]
  breakdown[moodA] = Math.round((1 - frac) * 100)
  breakdown[moodB] = Math.round(frac * 100)
  if (breakdown[moodA] + breakdown[moodB] !== 100) breakdown[moodB] = 100 - breakdown[moodA]
  return breakdown
}

/** Weighted average position 0–1 from a breakdown. */
export function breakdownToPosition(breakdown: MoodBreakdown): number {
  let sum = 0
  let weighted = 0
  MOOD_GRADIENT_ORDER.forEach((mood, i) => {
    const pct = breakdown[mood] ?? 0
    sum += pct
    weighted += (i / (MOOD_GRADIENT_ORDER.length - 1)) * pct
  })
  if (sum === 0) return 0.5
  return weighted / sum
}

/** Blend hex colors by breakdown (weighted average RGB). */
export function breakdownToColor(breakdown: MoodBreakdown): string {
  let r = 0, g = 0, b = 0, total = 0
  MOOD_GRADIENT_ORDER.forEach((mood, i) => {
    const pct = (breakdown[mood] ?? 0) / 100
    if (pct <= 0) return
    const [ri, gi, bi] = hexToRgb(MOOD_GRADIENT_COLORS[i])
    r += ri * pct
    g += gi * pct
    b += bi * pct
    total += pct
  })
  if (total === 0) return MOOD_GRADIENT_COLORS[0]
  return rgbToHex(r, g, b)
}

/** Diagonal gradient from blended mood breakdown. */
export function diagonalGradientForBreakdown(breakdown: MoodBreakdown): string {
  const color = breakdownToColor(breakdown)
  const fromColor = darkenHex(color, 0.2)
  return `linear-gradient(135deg, ${fromColor}, ${color})`
}

/** Normalize breakdown so values sum to 100. Returns new object. */
export function normalizeBreakdown(breakdown: MoodBreakdown): MoodBreakdown {
  const out = { ...breakdown }
  let sum = 0
  MOOD_GRADIENT_ORDER.forEach((m) => { sum += out[m] ?? 0 })
  if (sum === 0) return positionToBreakdown(0.5)
  MOOD_GRADIENT_ORDER.forEach((m) => { out[m] = Math.round(((out[m] ?? 0) / sum) * 100) })
  const adjust = 100 - Object.values(out).reduce((a, b) => a + b, 0)
  if (adjust !== 0 && MOOD_GRADIENT_ORDER.length > 0) out[MOOD_GRADIENT_ORDER[0]] = (out[MOOD_GRADIENT_ORDER[0]] ?? 0) + adjust
  return out
}

/** Get the breakdown for an entry (from moodPoint, moodBreakdown, or moodPosition). */
export function getBreakdownFromEntry(entry: {
  moodPoint?: MoodPoint | null
  moodPosition: number
  moodBreakdown?: MoodBreakdown | null
}): MoodBreakdown {
  if (entry.moodPoint != null) return pointToBreakdown(entry.moodPoint)
  if (entry.moodBreakdown != null) {
    const sum = Object.values(entry.moodBreakdown).reduce((a, b) => a + b, 0)
    if (sum > 0) return normalizeBreakdown(entry.moodBreakdown)
  }
  return positionToBreakdown(entry.moodPosition)
}

/** Radius of the center bullseye (0–1). Inside = 100% Neutral; outside = Neutral 0. */
const BULLSEYE_RADIUS = 0.06

/** Convert 2D wheel point to breakdown. Bullseye center = Neutral; outside = Neutral 0. */
export function pointToBreakdown(point: MoodPoint): MoodBreakdown {
  const breakdown = emptyBreakdown()
  const x = Math.max(-1, Math.min(1, point.x))
  const y = Math.max(-1, Math.min(1, point.y))
  const distance = Math.min(1, Math.sqrt(x * x + y * y))
  const angle = Math.atan2(x, -y)
  const angleNorm = angle < 0 ? angle + 2 * Math.PI : angle

  if (distance < BULLSEYE_RADIUS) {
    breakdown['Neutral'] = 100
    return breakdown
  }

  const n = WHEEL_SECTORS.length
  const sectorSize = (2 * Math.PI) / n
  const sectorIndex = angleNorm / sectorSize
  const i = Math.floor(sectorIndex) % n
  const frac = sectorIndex - Math.floor(sectorIndex)
  const moodA = WHEEL_SECTORS[i]
  const moodB = WHEEL_SECTORS[(i + 1) % n]

  breakdown['Neutral'] = 0
  breakdown[moodA] = Math.round((1 - frac) * 100)
  breakdown[moodB] = Math.round(frac * 100)

  const sum = Object.values(breakdown).reduce((a, b) => a + b, 0)
  if (sum !== 100) breakdown[moodB] = Math.max(0, (breakdown[moodB] ?? 0) + (100 - sum))
  return breakdown
}

/** Convert breakdown to best-fit wheel point (for migration / initial display). */
export function breakdownToPoint(breakdown: MoodBreakdown): MoodPoint {
  const neutral = breakdown['Neutral'] ?? 0
  const distance = 1 - neutral / 100

  if (neutral >= 100 * (1 - BULLSEYE_RADIUS)) return { x: 0, y: 0 }

  let bestAngle = 0
  let bestWeight = 0
  const n = WHEEL_SECTORS.length
  const sectorSize = (2 * Math.PI) / n

  for (let i = 0; i < n; i++) {
    const mood = WHEEL_SECTORS[i]
    const weight = breakdown[mood] ?? 0
    if (weight > bestWeight) {
      bestWeight = weight
      bestAngle = (i + 0.5) * sectorSize
    }
  }

  const next = (Math.floor(bestAngle / sectorSize) + 1) % n
  const nextWeight = breakdown[WHEEL_SECTORS[next]] ?? 0
  const total = bestWeight + nextWeight
  const frac = total > 0 ? nextWeight / total : 0
  const angle = (Math.floor(bestAngle / sectorSize) + frac) * sectorSize

  return {
    x: Math.sin(angle) * distance,
    y: -Math.cos(angle) * distance,
  }
}

/** Format breakdown for display, e.g. ["20% Calm", "80% Happy"]. Only includes non-zero. */
export function formatBreakdown(breakdown: MoodBreakdown): string[] {
  return MOOD_GRADIENT_ORDER.filter((m) => (breakdown[m] ?? 0) > 0)
    .map((m) => `${breakdown[m]}% ${m}`)
}
