"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RecipeDeleteButton({ recipeId }: { recipeId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (!window.confirm("Delete this recipe? Any meal-plan slots using it will also be removed.")) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/recipes/${recipeId}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/recipes/${recipeId}`)}`);
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Recipe could not be deleted.");
        return;
      }
      router.push("/recipes");
      router.refresh();
    } catch (reason) {
      console.error("Recipe delete request failed.", reason);
      setError("Recipe could not be deleted right now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button className="rounded-full border border-rose-200/50 bg-rose-900/40 px-4 py-2 text-sm font-semibold text-rose-100 hover:bg-rose-900/70" disabled={pending} onClick={remove} type="button">
        {pending ? "Deleting…" : "Delete recipe"}
      </button>
      {error ? <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p> : null}
    </div>
  );
}
