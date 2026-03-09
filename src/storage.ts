import type { MoodEntry, MoodEntryLegacy } from './types'
import { MOOD_GRADIENT_ORDER, positionToBreakdown, breakdownToPoint } from './utils/color'

const STORAGE_KEY = 'mood-calendar-entries'

/** Map legacy mood label to position 0–1. */
function moodToPosition(mood: string): number {
  const i = MOOD_GRADIENT_ORDER.indexOf(mood as (typeof MOOD_GRADIENT_ORDER)[number])
  if (i === -1) return 0.5
  return i / (MOOD_GRADIENT_ORDER.length - 1)
}

export function getEntries(): MoodEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as MoodEntryLegacy[]
    if (!Array.isArray(parsed)) return []
    return parsed.map((e) => {
      const moodPosition =
        e.moodPosition ?? (e.mood != null ? moodToPosition(e.mood) : 0.5)
      const moodBreakdown = e.moodBreakdown ?? positionToBreakdown(moodPosition)
      const moodPoint = e.moodPoint ?? breakdownToPoint(moodBreakdown)
      return {
        id: e.id,
        moodPoint,
        moodPosition,
        moodBreakdown,
        notes: e.notes,
        timestamp: e.timestamp,
      } as MoodEntry
    })
  } catch {
    return []
  }
}

export function saveEntries(entries: MoodEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function addEntry(entry: Omit<MoodEntry, 'id'>): MoodEntry {
  const entries = getEntries()
  const newEntry: MoodEntry = {
    ...entry,
    id: crypto.randomUUID(),
  }
  entries.push(newEntry)
  saveEntries(entries)
  return newEntry
}

export function updateEntry(id: string, updates: Partial<MoodEntry>): MoodEntry | null {
  const entries = getEntries()
  const index = entries.findIndex((e) => e.id === id)
  if (index === -1) return null
  entries[index] = { ...entries[index], ...updates }
  saveEntries(entries)
  return entries[index]
}

export function deleteEntry(id: string): boolean {
  const entries = getEntries().filter((e) => e.id !== id)
  if (entries.length === getEntries().length) return false
  saveEntries(entries)
  return true
}

/** Get the single mood entry for a given calendar day (date string YYYY-MM-DD). Uses latest entry of the day. */
export function getEntryForDate(dateStr: string): MoodEntry | null {
  const entries = getEntries()
  const dayEntries = entries.filter((e) => e.timestamp.startsWith(dateStr))
  if (dayEntries.length === 0) return null
  return dayEntries.sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]
}

/** Get all entries, grouped by date (YYYY-MM-DD). Each date has at most one "display" entry (latest). */
export function getEntriesByDate(): Map<string, MoodEntry> {
  const entries = getEntries()
  const byDate = new Map<string, MoodEntry>()
  for (const e of entries) {
    const dateStr = e.timestamp.slice(0, 10)
    const existing = byDate.get(dateStr)
    if (!existing || e.timestamp > existing.timestamp) byDate.set(dateStr, e)
  }
  return byDate
}
