import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { RemoveListingButton } from "@/components/remove-listing-button";
import { ClaimActions } from "@/components/claim-actions";
import { requireMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export default function MyListingsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-8">
      <Suspense fallback={<p role="status">Loading your listings…</p>}>
        <MyListings />
      </Suspense>
    </main>
  );
}

async function MyListings() {
  await connection();
  const member = await requireMember("/account/listings");
  const listings = await prisma.listing.findMany({
    where: { ownerId: member.id },
    include: {
      claims: {
        where: { status: "ACTIVE" },
        select: { id: true, claimant: { select: { name: true } } },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">Your contributions</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">My food listings</h1>
        </div>
        <Link className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white" href="/listings/new">
          Share more food
        </Link>
      </div>
      {listings.length ? (
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {listings.map((listing) => {
            const activeClaim = listing.claims[0];
            return (
              <article className="rounded-2xl border border-slate-200 bg-white p-5" key={listing.id}>
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-xl font-semibold text-slate-950">
                    <Link className="underline decoration-emerald-700 underline-offset-4" href={`/listings/${listing.id}`}>
                      {listing.title}
                    </Link>
                  </h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{listing.status.toLowerCase()}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {activeClaim ? `Claimed by ${activeClaim.claimant.name}` : `Pickup ends ${listing.pickupEndsAt.toLocaleString()}`}
                </p>
                {activeClaim ? (
                  <ClaimActions
                    allowComplete
                    claimId={activeClaim.id}
                  />
                ) : null}
                {listing.status !== "REMOVED" ? (
                  <>
                    <Link className="mt-4 inline-flex text-sm font-semibold text-emerald-800 underline underline-offset-4" href={`/listings/${listing.id}/edit`}>
                      Edit listing
                    </Link>
                    <RemoveListingButton listingId={listing.id} hasActiveClaim={Boolean(activeClaim)} />
                  </>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-7 rounded-2xl bg-white p-6 text-slate-600">You haven’t shared any food yet.</p>
      )}
    </section>
  );
}
