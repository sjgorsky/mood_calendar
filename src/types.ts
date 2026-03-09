export type MoodType =
  | 'Happy'
  | 'Calm'
  | 'Anxious'
  | 'Sad'
  | 'Angry'
  | 'Excited'
  | 'Tired'
  | 'Neutral'

/** Percentages per mood that sum to 100. Enables mixed emotions (e.g. 20% Calm, 80% Happy). */
export type MoodBreakdown = Record<MoodType, number>

/** 2D point in emotion wheel: x,y in [-1,1]. Center = Neutral, edge = full mood. */
export interface MoodPoint {
  x: number
  y: number
}

export interface MoodEntry {
  id: string
  /** 2D point on emotion wheel (center=Neutral). Preferred when set. */
  moodPoint?: MoodPoint
  /** Position on the mood continuum, 0–1. Legacy/fallback when no moodPoint. */
  moodPosition: number
  /** Mix across moods. Derived from moodPoint or moodPosition. */
  moodBreakdown?: MoodBreakdown
  notes?: string
  timestamp: string
}

/** Legacy: old entries may have mood instead of moodPosition; migration in storage. */
export interface MoodEntryLegacy {
  id: string
  mood?: MoodType
  moodPosition?: number
  moodPoint?: MoodPoint
  moodBreakdown?: MoodBreakdown
  notes?: string
  timestamp: string
}

export const MOOD_COLORS: Record<MoodType, string> = {
  Happy: '#FFD93D',
  Calm: '#6BCB77',
  Anxious: '#E8A838',
  Sad: '#4D96FF',
  Angry: '#FF6B6B',
  Excited: '#FF9F45',
  Tired: '#9B9B9B',
  Neutral: '#C4C4C4',
}
