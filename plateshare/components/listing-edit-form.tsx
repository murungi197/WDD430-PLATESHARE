"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

type ListingEditValues = {
  id: string;
  title: string;
  description: string;
  category: string;
  quantity: string;
  foodDetails: string;
  allergenInfo: string;
  pickupStartsAt: Date;
  pickupEndsAt: Date;
  pickupAddress: string;
  pickupInstructions: string | null;
};

function localDateTime(value: Date) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function ListingEditForm({ listing }: { listing: ListingEditValues }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const startsAt = new Date(String(form.get("pickupStartsAt") ?? ""));
    const endsAt = new Date(String(form.get("pickupEndsAt") ?? ""));
    const body = {
      title: form.get("title"),
      description: form.get("description"),
      category: form.get("category"),
      quantity: form.get("quantity"),
      foodDetails: form.get("foodDetails"),
      allergenInfo: form.get("allergenInfo"),
      pickupStartsAt: startsAt.toISOString(),
      pickupEndsAt: endsAt.toISOString(),
      pickupAddress: form.get("pickupAddress"),
      pickupInstructions: form.get("pickupInstructions"),
    };

    try {
      const response = await fetch(`/api/listings/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { error?: string };
      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/listings/${listing.id}/edit`)}`);
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Listing could not be saved.");
        return;
      }
      router.push(`/listings/${listing.id}`);
      router.refresh();
    } catch (reason) {
      console.error("Listing update request failed.", reason);
      setError("Listing update is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Field label="Title" name="title">
        <input className="form-input" id="title" name="title" required maxLength={120} defaultValue={listing.title} />
      </Field>
      <Field label="Description" name="description">
        <textarea className="form-input min-h-28" id="description" name="description" required maxLength={2000} defaultValue={listing.description} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" name="category">
          <select className="form-input" id="category" name="category" required defaultValue={listing.category}>
            <option value="PRODUCE">Produce</option><option value="BAKERY">Bakery</option>
            <option value="DAIRY">Dairy</option><option value="PANTRY">Pantry</option>
            <option value="PREPARED">Prepared food</option><option value="OTHER">Other</option>
          </select>
        </Field>
        <Field label="Quantity" name="quantity">
          <input className="form-input" id="quantity" name="quantity" type="number" min="1" max="10000" step="1" required defaultValue={listing.quantity} />
        </Field>
      </div>
      <Field label="Food details" name="foodDetails">
        <textarea className="form-input min-h-24" id="foodDetails" name="foodDetails" required defaultValue={listing.foodDetails} />
      </Field>
      <Field label="Allergen information" name="allergenInfo">
        <textarea className="form-input min-h-24" id="allergenInfo" name="allergenInfo" required defaultValue={listing.allergenInfo} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Pickup starts" name="pickupStartsAt">
          <input className="form-input" id="pickupStartsAt" name="pickupStartsAt" type="datetime-local" required defaultValue={localDateTime(listing.pickupStartsAt)} />
        </Field>
        <Field label="Pickup ends" name="pickupEndsAt">
          <input className="form-input" id="pickupEndsAt" name="pickupEndsAt" type="datetime-local" required defaultValue={localDateTime(listing.pickupEndsAt)} />
        </Field>
      </div>
      <Field label="Private pickup address" name="pickupAddress">
        <input className="form-input" id="pickupAddress" name="pickupAddress" required maxLength={500} defaultValue={listing.pickupAddress} />
      </Field>
      <Field label="Handoff instructions (optional)" name="pickupInstructions">
        <textarea className="form-input min-h-24" id="pickupInstructions" name="pickupInstructions" defaultValue={listing.pickupInstructions ?? ""} />
      </Field>
      {error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p> : null}
      <button className="w-full rounded-full bg-emerald-800 px-5 py-3 font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Saving changes…" : "Save changes"}
      </button>
    </form>
  );
}

function Field({ label, name, children }: { label: string; name: string; children: React.ReactNode }) {
  return <div><label className="mb-1.5 block text-sm font-semibold" htmlFor={name}>{label}</label>{children}</div>;
}
