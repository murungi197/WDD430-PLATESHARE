"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FavoriteRecipeButton({
  recipeId,
  initialFavorite,
}: {
  recipeId: string;
  initialFavorite: boolean;
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorite);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setPending(true);
    setError("");
    const next = !favorited;
    try {
      const response = await fetch(`/api/recipes/${recipeId}/favorite`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorited: next }),
      });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/recipes/${recipeId}`)}`);
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Recipe could not be saved.");
        return;
      }
      setFavorited(next);
      router.refresh();
    } catch (reason) {
      console.error("Favorite request failed.", reason);
      setError("Recipe could not be saved right now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        aria-pressed={favorited}
        className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-60"
        disabled={pending}
        onClick={toggle}
        type="button"
      >
        {pending ? "Saving…" : favorited ? "Saved to favorites" : "Save recipe"}
      </button>
      {error ? <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p> : null}
    </div>
  );
}
