# Mood Calendar

A mood tracking app that maps daily emotions to colors and visualizes them on a calendar heatmap.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** for build and dev server
- **Tailwind CSS v4** for styling
- **Recharts** for trend charts (pie, bar)
- **Supabase** for auth (email/password)
- **Local storage** for mood entries (user-scoped)

## Features

- **Mood entry**: Choose from 8 moods (Happy, Calm, Anxious, Sad, Angry, Excited, Tired, Neutral), each with a distinct color. Add optional notes; entries are timestamped automatically.
- **Calendar heatmap**: GitHub-style grid for the month. Each day shows its mood color; click a day to see details and notes. Month/year navigation and streak count (consecutive days logged).
- **Trends & insights**: Current month’s mood distribution (pie chart), most common mood, and mood-by-day-of-week (bar chart). Simple stats like “You felt Happy 12 days this month.”
- **UI/UX**: Minimal, calming layout with dark mode, smooth transitions, and mobile-friendly layout. Empty states with short encouraging copy.

## Run locally

1. Create a [Supabase project](https://supabase.com/dashboard) and get your Project URL and anon key from **Project Settings > API**.
2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. In Supabase Dashboard, set **Authentication > URL Configuration > Site URL** to `http://localhost:5173` for local dev.

4. Install and run:

   ```bash
   npm install
   npm run dev
   ```

Open [http://localhost:5173](http://localhost:5173). Sign up or sign in to access your mood journal.

## Build

```bash
npm run build
npm run preview   # serve dist
```

Mood entries are stored in `localStorage` under `mood-calendar-entries-{userId}`. User accounts are managed by Supabase Auth.
