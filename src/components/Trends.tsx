import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import type { MoodEntry } from '../types'
import { MOOD_GRADIENT_ORDER, MOOD_GRADIENT_COLORS, getBreakdownFromEntry } from '../utils/color'
import { dayOfWeek } from '../utils/calendar'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface TrendsProps {
  entries: MoodEntry[]
  month: number
  year: number
}

export function Trends({ entries, month, year }: TrendsProps) {
  const { distribution, byDayOfWeek, mostCommonLabel, statsByMood, totalDays } = useMemo(() => {
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 0)
    const inRange = entries.filter((e) => {
      const t = new Date(e.timestamp)
      return t >= start && t <= end
    })

    const countBySegment: number[] = new Array(MOOD_GRADIENT_ORDER.length).fill(0)
    const byDay: Record<number, number> = {}
    for (let i = 0; i < 7; i++) byDay[i] = 0

    const seen = new Set<string>()
    for (const e of inRange) {
      const dateStr = e.timestamp.slice(0, 10)
      if (seen.has(dateStr)) continue
      seen.add(dateStr)
      const breakdown = getBreakdownFromEntry(e)
      MOOD_GRADIENT_ORDER.forEach((mood, i) => {
        countBySegment[i] += (breakdown[mood] ?? 0) / 100
      })
      const dow = dayOfWeek(dateStr)
      byDay[dow]++
    }

    const distribution = countBySegment
      .map((value, i) => ({
        name: MOOD_GRADIENT_ORDER[i],
        value,
        color: MOOD_GRADIENT_COLORS[i],
      }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)

    const byDayOfWeek = DAY_NAMES.map((name, i) => ({
      day: name,
      count: byDay[i],
    }))

    let maxCount = 0
    let mostCommonIndex = 0
    countBySegment.forEach((c, i) => {
      if (c > maxCount) {
        maxCount = c
        mostCommonIndex = i
      }
    })
    const mostCommonLabel = maxCount > 0 ? MOOD_GRADIENT_ORDER[mostCommonIndex] : null

    const statsByMood = countBySegment
      .map((count, i) => ({ mood: MOOD_GRADIENT_ORDER[i], count }))
      .filter((s) => s.count > 0)

    return {
      distribution,
      byDayOfWeek,
      mostCommonLabel,
      statsByMood,
      totalDays: seen.size,
    }
  }, [entries, month, year])

  const monthName = new Date(year, month - 1, 1).toLocaleString('default', { month: 'long' })

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] p-8 text-center shadow-sm">
        <p className="text-[var(--text-muted)]">
          Log a few moods to see trends and insights here.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] p-4 sm:p-6 shadow-sm space-y-6 animate-slide-up">
      <h3 className="font-display font-semibold text-lg">Trends & insights</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-[var(--text-muted)] mb-2">
            You logged mood {totalDays} day{totalDays !== 1 ? 's' : ''} in {monthName}.
          </p>
          {statsByMood.length > 0 && mostCommonLabel && (
            <p className="text-sm text-[var(--text)]">
              Most common zone: <strong>{mostCommonLabel}</strong> (
              {statsByMood.find((s) => s.mood === mostCommonLabel)?.count} day
              {statsByMood.find((s) => s.mood === mostCommonLabel)?.count !== 1 ? 's' : ''}).
            </p>
          )}
        </div>
        {distribution.length > 0 && (
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={2}
                  label={({ name, value }) => `${name} ${Number(Number(value).toFixed(1))}`}
                >
                  {distribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                  }}
                  formatter={(value: unknown) => [`${Number(value ?? 0)} days`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {byDayOfWeek.some((d) => d.count > 0) && (
        <div>
          <p className="text-sm text-[var(--text-muted)] mb-3">Mood by day of week</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byDayOfWeek}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                  }}
                  formatter={(value: unknown) => [Number(value ?? 0) as React.ReactNode, 'days logged']}
                  labelFormatter={(label) => label}
                />
                <Bar
                  dataKey="count"
                  fill="var(--accent)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
