# Mood Calendar

A mood tracking app that maps daily emotions to colors and visualizes them on a calendar heatmap.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** for build and dev server
- **Tailwind CSS v4** for styling
- **Recharts** for trend charts (pie, bar)
- **Local storage** for persistence (no backend)

## Features

- **Mood entry**: Choose from 8 moods (Happy, Calm, Anxious, Sad, Angry, Excited, Tired, Neutral), each with a distinct color. Add optional notes; entries are timestamped automatically.
- **Calendar heatmap**: GitHub-style grid for the month. Each day shows its mood color; click a day to see details and notes. Month/year navigation and streak count (consecutive days logged).
- **Trends & insights**: Current month’s mood distribution (pie chart), most common mood, and mood-by-day-of-week (bar chart). Simple stats like “You felt Happy 12 days this month.”
- **UI/UX**: Minimal, calming layout with dark mode, smooth transitions, and mobile-friendly layout. Empty states with short encouraging copy.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview   # serve dist
```

## Mood color scheme

| Mood    | Hex     |
|---------|---------|
| Happy   | #FFD93D |
| Calm    | #6BCB77 |
| Anxious | #E8A838 |
| Sad     | #4D96FF |
| Angry   | #FF6B6B |
| Excited | #FF9F45 |
| Tired   | #9B9B9B |
| Neutral | #C4C4C4 |

Data is stored in `localStorage` under the key `mood-calendar-entries`. You can later replace this with an API or database.
