import { useRef, useCallback, useEffect, useState } from 'react'
import type { MoodPoint } from '../types'
import { pointToBreakdown, moodWheelGradientCss, WHEEL_SECTORS } from '../utils/color'

const SIZE = 520
const RADIUS = 236
const HANDLE_SIZE = 36
const LABEL_OFFSET = 72
const PADDING = 80
const TOTAL_SIZE = SIZE + 2 * PADDING
const CENTER = PADDING + SIZE / 2

interface MoodCirclePickerProps {
  point: MoodPoint
  onChange: (point: MoodPoint) => void
  accentColor: string
  'aria-label'?: string
}

function clientToPoint(clientX: number, clientY: number, rect: DOMRect): MoodPoint {
  const scale = rect.width / TOTAL_SIZE
  const effectiveRadius = RADIUS * scale
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  let x = (clientX - cx) / effectiveRadius
  let y = (clientY - cy) / effectiveRadius
  const d = Math.sqrt(x * x + y * y)
  if (d > 1) {
    x /= d
    y /= d
  }
  return { x, y }
}

export function MoodCirclePicker({
  point,
  onChange,
  accentColor,
  'aria-label': ariaLabel = 'Mood position',
}: MoodCirclePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const updateScale = () => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (!rect.width) return
      setScale(rect.width / TOTAL_SIZE)
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => {
      window.removeEventListener('resize', updateScale)
    }
  }, [])

  const handlePointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      onChange(clientToPoint(clientX, clientY, rect))
    },
    [onChange]
  )

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault()
      isDragging.current = true
      ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
      handlePointer(e.clientX, e.clientY)
    },
    [handlePointer]
  )

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return
      handlePointer(e.clientX, e.clientY)
    }
    const onPointerUp = () => {
      isDragging.current = false
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [handlePointer])

  const handleX = CENTER + point.x * RADIUS
  const handleY = CENTER + point.y * RADIUS

  const breakdown = pointToBreakdown(point)
  const distance = Math.sqrt(point.x * point.x + point.y * point.y)

  return (
    <div
      ref={containerRef}
      className="relative select-none touch-none overflow-visible w-full max-w-[600px] mx-auto"
      style={{
        aspectRatio: '1 / 1',
        perspective: '1200px',
      }}
      aria-label={ariaLabel}
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: TOTAL_SIZE,
          height: TOTAL_SIZE,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          className="absolute rounded-full cursor-crosshair overflow-hidden"
          style={{
            left: PADDING,
            top: PADDING,
            width: SIZE,
            height: SIZE,
            transform: 'rotateX(-12deg)',
            transformStyle: 'preserve-3d',
            background: [
              'radial-gradient(ellipse 100% 100% at 35% 25%, rgba(255,255,255,0.45) 0%, transparent 50%)',
              'radial-gradient(ellipse 100% 100% at 65% 85%, rgba(0,0,0,0.25) 0%, transparent 50%)',
              moodWheelGradientCss(),
            ].join(', '),
            boxShadow:
              '0 40px 80px -20px rgba(0,0,0,0.4), 0 15px 35px -15px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.08) inset',
          }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('[role="slider"]')) return
            e.preventDefault()
            handlePointer(e.clientX, e.clientY)
          }}
        />
        {WHEEL_SECTORS.map((mood, i) => {
          const angle = i * (2 * Math.PI) / WHEEL_SECTORS.length - Math.PI / 2
          const r = RADIUS + LABEL_OFFSET
          const x = CENTER + r * Math.cos(angle)
          const y = CENTER + r * Math.sin(angle)
          return (
            <span
              key={mood}
              className="absolute text-base font-medium text-[var(--text-muted)] pointer-events-none"
              style={{
                left: x,
                top: y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {mood}
            </span>
          )
        })}
        <div
          role="slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(distance * 100)}
          aria-valuetext={Object.entries(breakdown)
            .filter(([, v]) => v > 0)
            .map(([k, v]) => `${v}% ${k}`)
            .join(', ')}
          tabIndex={0}
          className="absolute rounded-full border-2 border-white shadow-lg cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-elevated)]"
          style={{
            width: HANDLE_SIZE,
            height: HANDLE_SIZE,
            left: handleX - HANDLE_SIZE / 2,
            top: handleY - HANDLE_SIZE / 2,
            background: accentColor,
          }}
          onPointerDown={onPointerDown}
          onKeyDown={(e) => {
            const step = 0.08
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              onChange({ x: Math.max(-1, Math.min(1, point.x + step)), y: point.y })
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              onChange({ x: Math.max(-1, Math.min(1, point.x - step)), y: point.y })
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              onChange({ x: point.x, y: Math.max(-1, Math.min(1, point.y - step)) })
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              onChange({ x: point.x, y: Math.max(-1, Math.min(1, point.y + step)) })
            }
          }}
        />
      </div>
    </div>
  )
}
