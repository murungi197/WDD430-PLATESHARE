"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

export function ProfileNameForm({ name }: { name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name") }),
      });
      const result = (await response.json()) as { name?: string; error?: string };
      if (response.status === 401) {
        router.push("/sign-in?next=%2Faccount");
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Profile could not be updated.");
        return;
      }
      setMessage(`Profile updated to ${result.name}.`);
      router.refresh();
    } catch (reason) {
      console.error("Profile update request failed.", reason);
      setError("Profile update is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-7 border-t border-slate-200 pt-6" onSubmit={submit}>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor="profile-name">Display name</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input className="form-input" id="profile-name" maxLength={80} minLength={2} name="name" required defaultValue={name} />
        <button className="shrink-0 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Saving…" : "Update profile"}</button>
      </div>
      {message ? <p className="mt-2 text-sm text-emerald-800" role="status">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p> : null}
    </form>
  );
}
