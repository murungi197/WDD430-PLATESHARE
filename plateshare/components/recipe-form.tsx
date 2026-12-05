"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export type RecipeFormValues = {
  id?: string;
  title: string;
  description: string;
  ingredients: string;
  instructions: string;
  prepMinutes: number;
  servings: number;
};

export function RecipeForm({ recipe }: { recipe?: RecipeFormValues }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get("title"),
      description: form.get("description"),
      ingredients: form.get("ingredients"),
      instructions: form.get("instructions"),
      prepMinutes: Number(form.get("prepMinutes")),
      servings: Number(form.get("servings")),
    };

    try {
      const response = await fetch(recipe ? `/api/recipes/${recipe.id}` : "/api/recipes", {
        method: recipe ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { id?: string; error?: string };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(recipe ? `/recipes/${recipe.id}/edit` : "/recipes/new")}`);
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Recipe could not be saved.");
        return;
      }
      router.push(`/recipes/${recipe?.id ?? result.id}`);
      router.refresh();
    } catch (reason) {
      console.error("Recipe save request failed.", reason);
      setError("Recipe save is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Field label="Recipe title" name="title">
        <input className="form-input" id="title" name="title" maxLength={120} required defaultValue={recipe?.title} />
      </Field>
      <Field label="Short description" name="description">
        <textarea className="form-input min-h-24" id="description" name="description" maxLength={1000} required defaultValue={recipe?.description} />
      </Field>
      <Field label="Ingredients" name="ingredients" hint="Add one ingredient per line, including amounts.">
        <textarea className="form-input min-h-40" id="ingredients" name="ingredients" maxLength={6000} required defaultValue={recipe?.ingredients} />
      </Field>
      <Field label="Instructions" name="instructions" hint="Add one step per line.">
        <textarea className="form-input min-h-48" id="instructions" name="instructions" maxLength={12000} required defaultValue={recipe?.instructions} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Preparation time (minutes)" name="prepMinutes">
          <input className="form-input" id="prepMinutes" name="prepMinutes" type="number" min="1" max="1440" step="1" required defaultValue={recipe?.prepMinutes ?? 30} />
        </Field>
        <Field label="Servings" name="servings">
          <input className="form-input" id="servings" name="servings" type="number" min="1" max="100" step="1" required defaultValue={recipe?.servings ?? 4} />
        </Field>
      </div>
      {error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p> : null}
      <button className="w-full rounded-full bg-emerald-800 px-5 py-3 font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Saving recipe…" : recipe ? "Save recipe changes" : "Publish recipe"}
      </button>
    </form>
  );
}

function Field({ label, name, hint, children }: { label: string; name: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor={name}>{label}</label>
      {hint ? <p className="mb-1.5 text-xs text-slate-500">{hint}</p> : null}
      {children}
    </div>
  );
}
