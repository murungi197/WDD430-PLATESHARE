"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type MealSlot = "BREAKFAST" | "LUNCH" | "DINNER";
type RecipeOption = { id: string; title: string };
type PlannedEntry = { id: string; recipeId: string; slot: MealSlot };
type PlanDay = { date: string; label: string };

const slots: { value: MealSlot; label: string }[] = [
  { value: "BREAKFAST", label: "Breakfast" },
  { value: "LUNCH", label: "Lunch" },
  { value: "DINNER", label: "Dinner" },
];

export function MealPlanBoard({
  days,
  recipes,
  entries,
}: {
  days: PlanDay[];
  recipes: RecipeOption[];
  entries: (PlannedEntry & { date: string })[];
}) {
  const router = useRouter();

  async function save(date: string, slot: MealSlot, recipeId: string) {
    const response = await fetch("/api/meal-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, slot, recipeId }),
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) throw new Error(result.error ?? "Meal plan could not be saved.");
    router.refresh();
  }

  async function remove(entryId: string) {
    const response = await fetch(`/api/meal-plan/${entryId}`, { method: "DELETE" });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) throw new Error(result.error ?? "Meal could not be removed.");
    router.refresh();
  }

  return (
    <div className="mt-7 grid gap-4 md:grid-cols-2">
      {days.map((day) => (
        <article className="rounded-2xl border border-slate-200 bg-white p-5" key={day.date}>
          <h2 className="mb-4 text-lg font-semibold text-slate-950">{day.label}</h2>
          <div className="space-y-4">
            {slots.map((slot) => {
              const entry = entries.find((item) => item.date === day.date && item.slot === slot.value);
              return (
                <PlanSlot
                  entry={entry}
                  inputId={`plan-${day.date}-${slot.value.toLowerCase()}`}
                  key={slot.value}
                  onRemove={remove}
                  onSave={(recipeId) => save(day.date, slot.value, recipeId)}
                  recipes={recipes}
                  slot={slot.label}
                />
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}

function PlanSlot({
  slot,
  inputId,
  recipes,
  entry,
  onSave,
  onRemove,
}: {
  slot: string;
  inputId: string;
  recipes: RecipeOption[];
  entry?: PlannedEntry;
  onSave: (recipeId: string) => Promise<void>;
  onRemove: (entryId: string) => Promise<void>;
}) {
  const [recipeId, setRecipeId] = useState(entry?.recipeId ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    if (!recipeId) {
      setMessage("Choose a recipe first.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      await onSave(recipeId);
      setMessage("Saved to your plan.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Meal plan could not be saved.");
    } finally {
      setPending(false);
    }
  }

  async function clear() {
    if (!entry) return;
    setPending(true);
    setMessage("");
    try {
      await onRemove(entry.id);
      setRecipeId("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Meal could not be removed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="border-t border-slate-100 pt-3">
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600" htmlFor={inputId}>{slot}</label>
      <select className="form-input" disabled={recipes.length === 0 || pending} id={inputId} onChange={(event) => setRecipeId(event.target.value)} value={recipeId}>
        <option value="">Choose a recipe</option>
        {recipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.title}</option>)}
      </select>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="rounded-full bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60" disabled={pending || !recipes.length} onClick={submit} type="button">
          {pending ? "Saving…" : entry ? "Update meal" : "Add meal"}
        </button>
        {entry ? <button className="rounded-full border border-rose-700/30 px-3 py-1.5 text-xs font-semibold text-rose-800" disabled={pending} onClick={clear} type="button">Remove</button> : null}
      </div>
      {message ? <p className="mt-2 text-xs text-slate-600" role="status">{message}</p> : null}
    </div>
  );
}
