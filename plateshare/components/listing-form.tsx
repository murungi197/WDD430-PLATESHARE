"use client";

import { useActionState } from "react";

import {
  createListingAction,
  type ListingCreateState,
} from "@/lib/actions/listings";

const initialState: ListingCreateState = { status: "idle" };

export function ListingForm() {
  const [state, formAction, pending] = useActionState(createListingAction, initialState);
  const values = state.values;

  return (
    <form action={formAction} className="space-y-5">
      <Field label="Title" name="title" error={state.fieldErrors?.title} value={values?.title}>
        <input className="form-input" id="title" name="title" maxLength={120} required defaultValue={values?.title} />
      </Field>

      <Field label="Description" name="description" error={state.fieldErrors?.description} value={values?.description}>
        <textarea className="form-input min-h-28" id="description" name="description" maxLength={2000} required defaultValue={values?.description} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Category" name="category" error={state.fieldErrors?.category}>
          <select className="form-input" id="category" name="category" required defaultValue={values?.category ?? ""}>
            <option value="" disabled>Select a category</option>
            <option value="PRODUCE">Produce</option>
            <option value="BAKERY">Bakery</option>
            <option value="DAIRY">Dairy</option>
            <option value="PANTRY">Pantry</option>
            <option value="PREPARED">Prepared food</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>
        <Field label="Quantity" name="quantity" error={state.fieldErrors?.quantity}>
          <input className="form-input" id="quantity" name="quantity" type="number" min="1" max="10000" step="1" required defaultValue={values?.quantity} />
        </Field>
      </div>

      <Field label="Food details" name="foodDetails" error={state.fieldErrors?.foodDetails}>
        <textarea className="form-input min-h-24" id="foodDetails" name="foodDetails" maxLength={1000} required defaultValue={values?.foodDetails} />
      </Field>

      <Field label="Allergen information" name="allergenInfo" error={state.fieldErrors?.allergenInfo}>
        <textarea className="form-input min-h-24" id="allergenInfo" name="allergenInfo" maxLength={1000} required defaultValue={values?.allergenInfo ?? ""} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Pickup starts" name="pickupStartsAt" error={state.fieldErrors?.pickupStartsAt}>
          <input className="form-input" id="pickupStartsAt" name="pickupStartsAt" type="datetime-local" required defaultValue={values?.pickupStartsAt} />
        </Field>
        <Field label="Pickup ends" name="pickupEndsAt" error={state.fieldErrors?.pickupEndsAt}>
          <input className="form-input" id="pickupEndsAt" name="pickupEndsAt" type="datetime-local" required defaultValue={values?.pickupEndsAt} />
        </Field>
      </div>

      <Field label="Private pickup address" name="pickupAddress" error={state.fieldErrors?.pickupAddress}>
        <input className="form-input" id="pickupAddress" name="pickupAddress" maxLength={500} required defaultValue={values?.pickupAddress} />
      </Field>

      <Field label="Handoff instructions (optional)" name="pickupInstructions" error={state.fieldErrors?.pickupInstructions}>
        <textarea className="form-input min-h-24" id="pickupInstructions" name="pickupInstructions" maxLength={1000} defaultValue={values?.pickupInstructions} />
      </Field>

      {state.message ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert">{state.message}</p> : null}

      <button className="w-full rounded-full bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "Publishing listing…" : "Publish listing"}
      </button>
    </form>
  );
}

function Field({ label, name, error, value, children }: { label: string; name: string; error?: string; value?: string; children: React.ReactNode }) {
  void value;
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold" htmlFor={name}>{label}</label>
      {children}
      {error ? <p className="field-error" id={`${name}-error`}>{error}</p> : null}
    </div>
  );
}
