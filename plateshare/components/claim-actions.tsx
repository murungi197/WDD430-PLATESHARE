"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClaimActions({
  claimId,
  allowCancel = true,
  allowComplete = false,
}: {
  claimId: string;
  allowCancel?: boolean;
  allowComplete?: boolean;
}) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<"cancel" | "complete" | null>(
    null,
  );
  const [error, setError] = useState("");

  async function update(action: "cancel" | "complete") {
    setPendingAction(action);
    setError("");
    try {
      const response = await fetch(`/api/claims/${claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "The claim could not be updated.");
        return;
      }
      router.refresh();
    } catch (reason) {
      console.error("Claim update request failed.", reason);
      setError("Claim management is temporarily unavailable.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {allowComplete ? (
        <button
          className="rounded-full bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          disabled={pendingAction !== null}
          onClick={() => update("complete")}
          type="button"
        >
          {pendingAction === "complete" ? "Completing…" : "Mark collected"}
        </button>
      ) : null}
      {allowCancel ? (
        <button
          className="rounded-full border border-rose-700/30 px-4 py-2 text-sm font-semibold text-rose-800 disabled:opacity-60"
          disabled={pendingAction !== null}
          onClick={() => update("cancel")}
          type="button"
        >
          {pendingAction === "cancel" ? "Cancelling…" : "Cancel claim"}
        </button>
      ) : null}
      {error ? (
        <p className="w-full text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
