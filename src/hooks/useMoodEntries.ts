import { useState, useEffect, useCallback } from 'react'
import type { MoodEntry } from '../types'
import * as storage from '../storage'

const STORAGE_KEY_PREFIX = 'mood-calendar-entries'

export function useMoodEntries(userId: string | undefined) {
  const [entries, setEntries] = useState<MoodEntry[]>([])

  const load = useCallback(() => {
    if (!userId) {
      setEntries([])
      return
    }
    setEntries(storage.getEntries(userId))
  }, [userId])

  useEffect(() => {
    load()
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith(STORAGE_KEY_PREFIX) && userId && e.key === `${STORAGE_KEY_PREFIX}-${userId}`)
        load()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [load, userId])

  const addEntry = useCallback(
    (entry: Omit<MoodEntry, 'id'>) => {
      if (!userId) throw new Error('User must be logged in to add entries')
      const added = storage.addEntry(userId, entry)
      setEntries(storage.getEntries(userId))
      return added
    },
    [userId]
  )

  const updateEntry = useCallback(
    (id: string, updates: Partial<MoodEntry>) => {
      if (!userId) return null
      const updated = storage.updateEntry(userId, id, updates)
      if (updated) setEntries(storage.getEntries(userId))
      return updated
    },
    [userId]
  )

  const deleteEntry = useCallback(
    (id: string) => {
      if (!userId) return false
      const ok = storage.deleteEntry(userId, id)
      if (ok) setEntries(storage.getEntries(userId))
      return ok
    },
    [userId]
  )

  return { entries, addEntry, updateEntry, deleteEntry, refresh: load }
}
