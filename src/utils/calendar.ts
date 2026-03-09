/** YYYY-MM-DD for a given date */
export function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Start of day in local time, then to ISO (so we get correct YYYY-MM-DD) */
export function todayKey(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** All days in a month as YYYY-MM-DD (1..lastDay) */
export function daysInMonth(year: number, month: number): string[] {
  const first = new Date(year, month - 1, 1)
  const last = new Date(year, month, 0)
  const out: string[] = []
  for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    out.push(`${y}-${m}-${day}`)
  }
  return out
}

/** Day of week 0=Sun, 6=Sat for a YYYY-MM-DD string */
export function dayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).getDay()
}

/** Month name */
export function monthName(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })
}

/** Consecutive days with entries (from entriesByDate). Returns array of streak lengths from today going back. */
export function getStreaks(entriesByDate: Map<string, unknown>): number[] {
  const today = todayKey()
  const streaks: number[] = []
  let current = 0
  let d = new Date(today + 'T12:00:00')
  for (let i = 0; i < 365; i++) {
    const key = dateKey(d)
    if (entriesByDate.has(key)) {
      current++
    } else {
      if (current > 0) streaks.push(current)
      current = 0
    }
    d.setDate(d.getDate() - 1)
  }
  if (current > 0) streaks.push(current)
  return streaks
}
