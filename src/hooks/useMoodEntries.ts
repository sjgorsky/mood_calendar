import { useState, useEffect, useCallback } from 'react'
import type { MoodEntry } from '../types'
import * as storage from '../storage'

export function useMoodEntries() {
  const [entries, setEntries] = useState<MoodEntry[]>([])

  const load = useCallback(() => {
    setEntries(storage.getEntries())
  }, [])

  useEffect(() => {
    load()
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'mood-calendar-entries') load()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [load])

  const addEntry = useCallback((entry: Omit<MoodEntry, 'id'>) => {
    const added = storage.addEntry(entry)
    setEntries(storage.getEntries())
    return added
  }, [])

  const updateEntry = useCallback((id: string, updates: Partial<MoodEntry>) => {
    const updated = storage.updateEntry(id, updates)
    if (updated) setEntries(storage.getEntries())
    return updated
  }, [])

  const deleteEntry = useCallback((id: string) => {
    const ok = storage.deleteEntry(id)
    if (ok) setEntries(storage.getEntries())
    return ok
  }, [])

  return { entries, addEntry, updateEntry, deleteEntry, refresh: load }
}
