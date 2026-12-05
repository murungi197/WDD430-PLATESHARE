"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReportContentButton({
  target,
  targetId,
}: {
  target: "LISTING" | "RECIPE";
  targetId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target,
          targetId,
          reason: form.get("reason"),
          details: form.get("details"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (!response.ok) {
        setMessage(result.error ?? "The report could not be submitted.");
        return;
      }
      setOpen(false);
      setMessage("Thank you. This report has been submitted for review.");
    } catch (reason) {
      console.error("Content report request failed.", reason);
      setMessage("The report could not be submitted right now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      {open ? (
        <form className="rounded-xl border border-slate-200 bg-white p-4" onSubmit={submit}>
          <label className="block text-sm font-semibold text-slate-800" htmlFor={`${target}-${targetId}-reason`}>
            Reason
          </label>
          <select
            className="form-input mt-1.5"
            id={`${target}-${targetId}-reason`}
            name="reason"
            required
          >
            <option value="">Select a reason</option>
            <option value="INAPPROPRIATE">Inappropriate content</option>
            <option value="MISLEADING">Misleading information</option>
            <option value="UNSAFE">Safety concern</option>
            <option value="SPAM">Spam or solicitation</option>
            <option value="OTHER">Other</option>
          </select>
          <label className="mt-3 block text-sm font-semibold text-slate-800" htmlFor={`${target}-${targetId}-details`}>
            Additional details
          </label>
          <textarea
            className="form-input mt-1.5 min-h-24"
            id={`${target}-${targetId}-details`}
            maxLength={1000}
            name="details"
          />
          <div className="mt-3 flex gap-2">
            <button
              className="rounded-full bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Submitting…" : "Submit report"}
            </button>
            <button
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold"
              disabled={pending}
              onClick={() => setOpen(false)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          className="text-sm font-semibold text-slate-600 underline underline-offset-4 hover:text-rose-700"
          onClick={() => setOpen(true)}
          type="button"
        >
          Report this {target.toLowerCase()}
        </button>
      )}
      {message ? <p className="mt-2 text-sm text-slate-700" role="status">{message}</p> : null}
    </div>
  );
}
