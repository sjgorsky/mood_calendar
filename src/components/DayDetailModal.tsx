import type { MoodEntry } from '../types'
import { getBreakdownFromEntry, breakdownToColor, formatBreakdown } from '../utils/color'

interface DayDetailModalProps {
  dateStr: string
  entry: MoodEntry | null
  onClose: () => void
}

export function DayDetailModal({ dateStr, entry, onClose }: DayDetailModalProps) {
  const date = new Date(dateStr + 'T12:00:00')
  const formatted = date.toLocaleDateString('default', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const breakdown = entry ? getBreakdownFromEntry(entry) : null
  const color = entry && breakdown ? breakdownToColor(breakdown) : null
  const parts = breakdown ? formatBreakdown(breakdown) : []
  const singleMood = parts.length === 1 && parts[0]?.startsWith('100%')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Day details"
    >
      <div
        className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] shadow-xl max-w-sm w-full p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <h3 className="font-display font-semibold text-lg">{formatted}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {entry ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-full flex-shrink-0"
                style={{ backgroundColor: color ?? undefined }}
              />
              <div className="flex flex-col gap-0.5">
                {singleMood ? (
                  <span className="font-medium">{parts[0]?.replace('100% ', '')}</span>
                ) : (
                  parts.map((p) => (
                    <span key={p} className="text-sm font-medium text-[var(--text)]">
                      {p}
                    </span>
                  ))
                )}
              </div>
            </div>
            {entry.notes && (
              <p className="text-sm text-[var(--text-muted)] bg-[var(--bg)] rounded-xl p-3">
                {entry.notes}
              </p>
            )}
            <p className="text-xs text-[var(--text-muted)]">
              Logged {new Date(entry.timestamp).toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="text-[var(--text-muted)]">No mood logged for this day.</p>
        )}
      </div>
    </div>
  )
}
