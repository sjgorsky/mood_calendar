import { useState, useMemo } from 'react'
import type { MoodEntry } from '../types'
import { getBreakdownFromEntry, diagonalGradientForBreakdown, formatBreakdown } from '../utils/color'
import {
  daysInMonth,
  dayOfWeek,
  monthName,
  getStreaks,
  todayKey,
} from '../utils/calendar'
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function entriesToByDate(entries: MoodEntry[]): Map<string, MoodEntry> {
  const byDate = new Map<string, MoodEntry>()
  for (const e of entries) {
    const dateStr = e.timestamp.slice(0, 10)
    const existing = byDate.get(dateStr)
    if (!existing || e.timestamp > existing.timestamp) byDate.set(dateStr, e)
  }
  return byDate
}

interface CalendarHeatmapProps {
  entries: MoodEntry[]
  onDayClick?: (dateStr: string, entry: MoodEntry | null) => void
}

export function CalendarHeatmap({ entries, onDayClick }: CalendarHeatmapProps) {
  const today = todayKey()
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date()
    return { year: d.getFullYear(), month: d.getMonth() + 1 }
  })

  const entriesByDate = useMemo(() => entriesToByDate(entries), [entries])
  const days = useMemo(
    () => daysInMonth(viewDate.year, viewDate.month),
    [viewDate.year, viewDate.month]
  )
  const streaks = useMemo(() => getStreaks(entriesByDate), [entriesByDate])
  const currentStreak = streaks[0] ?? 0

  const goPrev = () => {
    setViewDate((prev) => {
      if (prev.month === 1) return { year: prev.year - 1, month: 12 }
      return { year: prev.year, month: prev.month - 1 }
    })
  }
  const goNext = () => {
    setViewDate((prev) => {
      if (prev.month === 12) return { year: prev.year + 1, month: 1 }
      return { year: prev.year, month: prev.month + 1 }
    })
  }
  const goToday = () => {
    const d = new Date()
    setViewDate({ year: d.getFullYear(), month: d.getMonth() + 1 })
  }

  const firstDay = days[0] ? dayOfWeek(days[0]) : 0
  const padding = Array(firstDay).fill(null)

  return (
    <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] p-4 sm:p-6 shadow-sm animate-slide-up">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="p-2 rounded-lg hover:bg-[var(--border)] transition-colors text-[var(--text-muted)] hover:text-[var(--text)]"
            aria-label="Previous month"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="font-display font-semibold text-lg min-w-[140px] text-center">
            {monthName(viewDate.month)} {viewDate.year}
          </h2>
          <button
            type="button"
            onClick={goNext}
            className="p-2 rounded-lg hover:bg-[var(--border)] transition-colors text-[var(--text-muted)] hover:text-[var(--text)]"
            aria-label="Next month"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <button
          type="button"
          onClick={goToday}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Today
        </button>
      </div>

      {currentStreak > 0 && (
        <p className="text-sm text-[var(--text-muted)] mb-3">
          🔥 {currentStreak} day{currentStreak !== 1 ? 's' : ''} in a row
        </p>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[280px]">
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-medium text-[var(--text-muted)] py-1"
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {padding.map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {days.map((dateStr) => {
              const entry = entriesByDate.get(dateStr) ?? null
              const isToday = dateStr === today
              const breakdown = entry ? getBreakdownFromEntry(entry) : null
              const titleParts = entry && breakdown ? [dateStr, ...formatBreakdown(breakdown), entry.notes].filter(Boolean) : [dateStr]
              return (
                <button
                  key={dateStr}
                  type="button"
                  className="mood-cell aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-medium focus:outline-none"
                  style={
                    entry && breakdown
                      ? { backgroundImage: diagonalGradientForBreakdown(breakdown), borderColor: isToday ? 'var(--accent)' : 'transparent' }
                      : { backgroundColor: 'var(--bg)', borderColor: isToday ? 'var(--accent)' : 'transparent' }
                  }
                  onClick={() => onDayClick?.(dateStr, entry)}
                  title={entry ? titleParts.join(' — ') : dateStr}
                >
                  {!entry && (
                    <span className="text-[var(--text-muted)] opacity-60">
                      {new Date(dateStr + 'T12:00:00').getDate()}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
