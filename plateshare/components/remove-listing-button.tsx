"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RemoveListingButton({
  listingId,
  hasActiveClaim,
}: {
  listingId: string;
  hasActiveClaim: boolean;
}) {
  const router = useRouter();
  const [claimExists, setClaimExists] = useState(hasActiveClaim);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function remove(confirmActiveClaim: boolean) {
    let keepConfirmationOpen = false;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmActiveClaim }),
      });
      const result = (await response.json()) as {
        error?: string;
        confirmationRequired?: boolean;
      };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent("/account/listings")}`);
        return;
      }
      if (!response.ok) {
        if (result.confirmationRequired) {
          setClaimExists(true);
          setConfirming(true);
          keepConfirmationOpen = true;
          return;
        }
        setError(result.error ?? "This listing could not be removed.");
        return;
      }
      router.refresh();
    } catch (reason) {
      console.error("Listing removal request failed.", reason);
      setError("Listing removal is temporarily unavailable.");
    } finally {
      setPending(false);
      if (!keepConfirmationOpen) setConfirming(false);
    }
  }

  return (
    <div>
      {confirming ? (
        <div className="mt-3 rounded-xl bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-950">
            {claimExists
              ? "Removing this listing will cancel its active claim and remove pickup details from the claimant’s view. Continue?"
              : "Remove this listing from browse results? This cannot be undone."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="rounded-full bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={pending}
              onClick={() => remove(claimExists)}
              type="button"
            >
              {pending ? "Removing…" : "Confirm removal"}
            </button>
            <button
              className="rounded-full border border-amber-900/20 px-4 py-2 text-sm font-semibold"
              disabled={pending}
              onClick={() => setConfirming(false)}
              type="button"
            >
              Keep listing
            </button>
          </div>
        </div>
      ) : (
        <button
          className="mt-3 rounded-full border border-rose-700/30 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50"
          onClick={() => setConfirming(true)}
          type="button"
        >
          Remove listing
        </button>
      )}
      {error ? <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p> : null}
    </div>
  );
}
