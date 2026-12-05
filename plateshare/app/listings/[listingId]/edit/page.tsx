import { connection } from "next/server";
import { notFound } from "next/navigation";

import { ListingEditForm } from "@/components/listing-edit-form";
import { requireListingOwner } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

type EditPageProps = { params: Promise<{ listingId: string }> };

export default async function EditListingPage({ params }: EditPageProps) {
  const { listingId } = await params;
  await connection();
  await requireListingOwner(listingId);
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status === "REMOVED") notFound();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">Listing owner</p>
        <h1 className="mb-7 mt-3 text-3xl font-semibold tracking-tight text-slate-950">Edit listing</h1>
        <ListingEditForm listing={listing} />
      </section>
    </main>
  );
}
