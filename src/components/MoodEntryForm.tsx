import { useState, useCallback, useEffect } from "react";
import type { MoodBreakdown, MoodPoint } from "../types";
import {
  positionToBreakdown,
  breakdownToColor,
  breakdownToPoint,
  normalizeBreakdown,
  pointToBreakdown,
  MOOD_GRADIENT_ORDER,
  MOOD_GRADIENT_COLORS,
} from "../utils/color";
import { MoodCirclePicker } from "./MoodCirclePicker";

interface MoodEntryFormProps {
  onSave: (
    moodPoint: MoodPoint,
    moodBreakdown: MoodBreakdown,
    notes?: string,
  ) => void;
  initialPoint?: MoodPoint | null;
  initialBreakdown?: MoodBreakdown | null;
  initialPosition?: number;
  initialNotes?: string;
}

export function MoodEntryForm({
  onSave,
  initialPoint = null,
  initialBreakdown = null,
  initialPosition = 0.5,
  initialNotes = "",
}: MoodEntryFormProps) {
  const [point, setPoint] = useState<MoodPoint>(() => {
    if (initialPoint) return initialPoint;
    if (
      initialBreakdown &&
      Object.values(initialBreakdown).some((v) => v > 0)
    ) {
      return breakdownToPoint(normalizeBreakdown(initialBreakdown));
    }
    return breakdownToPoint(positionToBreakdown(initialPosition));
  });
  const [breakdown, setBreakdown] = useState<MoodBreakdown>(() =>
    pointToBreakdown(point),
  );
  const [showMix, setShowMix] = useState(false);
  const [notes, setNotes] = useState(initialNotes);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!showMix) setBreakdown(pointToBreakdown(point));
  }, [point, showMix]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBreakdown = showMix
      ? normalizeBreakdown(breakdown)
      : pointToBreakdown(point);
    const finalPoint = showMix ? breakdownToPoint(finalBreakdown) : point;
    onSave(finalPoint, finalBreakdown, notes.trim() || undefined);
    setSaved(true);
    setNotes("");
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCircleChange = useCallback(
    (p: MoodPoint) => {
      setPoint(p);
      if (showMix) setBreakdown(pointToBreakdown(p));
    },
    [showMix],
  );

  const handleMixChange = useCallback(
    (mood: keyof MoodBreakdown, value: number) => {
      const v = Math.max(0, Math.min(100, value));
      setBreakdown((prev) => ({ ...prev, [mood]: v }));
    },
    [],
  );

  const currentColor = breakdownToColor(breakdown);
  const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const sumValid = sum === 100;

  const displayBreakdown = showMix ? breakdown : pointToBreakdown(point);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] p-5 sm:p-6 shadow-sm animate-fade-in"
    >
      <p className="text-sm text-[var(--text-muted)] mb-4"></p>
      <div className="mb-4 flex flex-col items-center">
        <MoodCirclePicker
          point={point}
          onChange={handleCircleChange}
          accentColor={currentColor}
          aria-label="Mood position on emotion wheel"
        />
        <p
          className="mt-3 text-sm font-medium px-3 py-1 rounded-full"
          style={{ backgroundColor: `${currentColor}22`, color: currentColor }}
        >
          {MOOD_GRADIENT_ORDER.filter((m) => (displayBreakdown[m] ?? 0) > 0)
            .map((m) => `${displayBreakdown[m]}% ${m}`)
            .join(", ")}
        </p>
      </div>

      <div className="mb-4">
        <button
          type="button"
          onClick={() => {
            if (showMix && sumValid) setPoint(breakdownToPoint(breakdown));
            setShowMix((s) => !s);
          }}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          {showMix ? "Hide mix" : "Fine-tune mix (e.g. 20% Calm, 80% Happy)"}
        </button>
        {showMix && (
          <div className="mt-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
            <p className="text-xs text-[var(--text-muted)] mb-2">
              Set percentages per mood (should sum to 100).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOOD_GRADIENT_ORDER.map((mood) => (
                <label key={mood} className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded flex-shrink-0"
                    style={{
                      backgroundColor:
                        MOOD_GRADIENT_COLORS[
                          MOOD_GRADIENT_ORDER.indexOf(mood)
                        ] ?? "var(--border)",
                    }}
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={breakdown[mood] ?? 0}
                    onChange={(e) =>
                      handleMixChange(mood, Number(e.target.value))
                    }
                    className="w-14 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-sm text-[var(--text)]"
                  />
                  <span className="text-xs text-[var(--text-muted)]">
                    {mood}
                  </span>
                </label>
              ))}
            </div>
            <p
              className={`text-xs ${sumValid ? "text-[var(--text-muted)]" : "text-amber-600 dark:text-amber-400"}`}
            >
              Sum: {sum}%
            </p>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-[var(--text-muted)] mb-2"
        >
          Optional notes
        </label>
        <textarea
          id="notes"
          placeholder="Anything you'd like to remember..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder-[var(--text-muted)] px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
        />
      </div>
      <button
        type="submit"
        disabled={showMix && !sumValid}
        className="w-full py-3 rounded-xl font-semibold text-white bg-[var(--accent)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
      >
        {saved ? "Saved ✓" : "Save mood"}
      </button>
    </form>
  );
}
