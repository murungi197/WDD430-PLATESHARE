"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClaimListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function claim() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/listings/${listingId}/claim`, {
        method: "POST",
      });
      const result = (await response.json()) as {
        error?: string;
      };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/listings/${listingId}`)}`);
        return;
      }
      if (!response.ok) {
        setMessage(result.error ?? "This listing could not be claimed.");
        setConfirming(false);
        return;
      }
      setConfirming(false);
      setMessage("Claim confirmed. Pickup details are now available below.");
      router.refresh();
    } catch (error) {
      console.error("Listing claim request failed.", error);
      setMessage("Claiming this listing is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  if (confirming) {
    return (
      <div className="mt-6 rounded-xl border border-emerald-900/15 bg-white p-4">
        <p className="text-sm leading-6 text-slate-700">
          Confirm you can collect this food during the listed pickup window.
          Only one member can claim it.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            className="rounded-full bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            disabled={pending}
            onClick={claim}
            type="button"
          >
            {pending ? "Claiming…" : "Confirm claim"}
          </button>
          <button
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold"
            disabled={pending}
            onClick={() => setConfirming(false)}
            type="button"
          >
            Cancel
          </button>
        </div>
        {message ? <p className="mt-3 text-sm text-rose-700" role="alert">{message}</p> : null}
      </div>
    );
  }

  return (
    <div className="mt-6">
      <button
        className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        onClick={() => setConfirming(true)}
        type="button"
      >
        Claim this food
      </button>
      {message ? <p className="mt-3 text-sm text-rose-700" role="alert">{message}</p> : null}
    </div>
  );
}
