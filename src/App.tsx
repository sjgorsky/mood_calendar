import { useState, useCallback } from 'react'
import { useAuth } from './contexts/AuthContext'
import { useMoodEntries } from './hooks/useMoodEntries'
import { useDarkMode } from './hooks/useDarkMode'
import { Header } from './components/Header'
import { MoodEntryForm } from './components/MoodEntryForm'
import { CalendarHeatmap } from './components/CalendarHeatmap'
import { Trends } from './components/Trends'
import { DayDetailModal } from './components/DayDetailModal'
import { AuthPage } from './components/AuthPage'
import type { MoodEntry, MoodBreakdown, MoodPoint } from './types'
import { todayKey } from './utils/calendar'

function App() {
  const { user, loading, signOut } = useAuth()
  const [dark, setDark] = useDarkMode()
  const { entries, addEntry } = useMoodEntries(user?.id)
  const [modal, setModal] = useState<{ dateStr: string; entry: MoodEntry | null } | null>(null)
  const now = new Date()
  const trendView = { month: now.getMonth() + 1, year: now.getFullYear() }

  const handleSaveMood = useCallback(
    (moodPoint: MoodPoint, moodBreakdown: MoodBreakdown, notes?: string) => {
      addEntry({
        moodPoint,
        moodBreakdown,
        moodPosition: 0.5,
        notes,
        timestamp: new Date().toISOString(),
      })
    },
    [addEntry]
  )

  const handleDayClick = useCallback((dateStr: string, entry: MoodEntry | null) => {
    setModal({ dateStr, entry })
  }, [])

  const todayStr = todayKey()
  const todayEntry = entries
    .filter((e) => e.timestamp.startsWith(todayStr))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0] ?? null
  const hasAnyEntries = entries.length > 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-[var(--text-muted)]">Loading…</div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return (
      <div className="min-h-screen flex flex-col">
      <Header dark={dark} onToggleDark={() => setDark(!dark)} onSignOut={signOut} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-8">
        <section>
          <h2 className="font-display font-semibold text-lg mb-3 text-[var(--text)]">
            How are you feeling?
          </h2>
          <MoodEntryForm
            onSave={handleSaveMood}
            initialPoint={todayEntry?.moodPoint ?? null}
            initialBreakdown={todayEntry?.moodBreakdown ?? null}
            initialPosition={todayEntry?.moodPosition ?? 0.5}
            initialNotes={todayEntry?.notes ?? ''}
          />
          {!hasAnyEntries && (
            <p className="mt-4 text-sm text-[var(--text-muted)] animate-fade-in">
              Your first entry will start your journey. Every day you log helps you see patterns over time.
            </p>
          )}
        </section>

        <section>
          <h2 className="font-display font-semibold text-lg mb-3 text-[var(--text)]">
            Your month
          </h2>
          {!hasAnyEntries ? (
            <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] border-dashed p-12 text-center">
              <p className="text-[var(--text-muted)] mb-2">
                Your calendar will light up here once you start logging.
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Click any day to see details.
              </p>
            </div>
          ) : (
            <CalendarHeatmap entries={entries} onDayClick={handleDayClick} />
          )}
        </section>

        <section>
          <h2 className="font-display font-semibold text-lg mb-3 text-[var(--text)]">
            Insights
          </h2>
          <Trends
            entries={entries}
            month={trendView.month}
            year={trendView.year}
          />
        </section>
      </main>

      {modal && (
        <DayDetailModal
          dateStr={modal.dateStr}
          entry={modal.entry}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}

export default App
