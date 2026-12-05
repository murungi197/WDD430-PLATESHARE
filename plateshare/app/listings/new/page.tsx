import { ListingForm } from "@/components/listing-form";
import { requireMember } from "@/lib/authz";

export default async function NewListingPage() {
  await requireMember("/listings/new");

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">
          Share surplus food
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          Create a food listing
        </h1>
        <p className="mb-7 mt-2 text-sm leading-6 text-slate-600">
          Required fields are marked by the form. Pickup address details remain private.
        </p>
        <ListingForm />
      </section>
    </main>
  );
}
