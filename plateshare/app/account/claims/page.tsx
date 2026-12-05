import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ClaimActions } from "@/components/claim-actions";
import { requireMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export default function MyClaimsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-8">
      <Suspense fallback={<p role="status">Loading your claims…</p>}>
        <MyClaims />
      </Suspense>
    </main>
  );
}

async function MyClaims() {
  await connection();
  const member = await requireMember("/account/claims");
  const claims = await prisma.claim.findMany({
    where: { claimantId: member.id },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          pickupStartsAt: true,
          pickupEndsAt: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">
            Your pickups
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            My claims
          </h1>
        </div>
        <Link
          className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800"
          href="/"
        >
          Browse available food
        </Link>
      </div>

      {claims.length ? (
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {claims.map((claim) => (
            <article
              className="rounded-2xl border border-slate-200 bg-white p-5"
              key={claim.id}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-xl font-semibold text-slate-950">
                  <Link
                    className="underline decoration-emerald-700 underline-offset-4"
                    href={`/listings/${claim.listing.id}`}
                  >
                    {claim.listing.title}
                  </Link>
                </h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                  {claim.status.toLowerCase()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Pickup: {claim.listing.pickupStartsAt.toLocaleString()}
                {" – "}
                {claim.listing.pickupEndsAt.toLocaleString()}
              </p>
              {claim.status === "ACTIVE" ? (
                <ClaimActions
                  allowCancel
                  allowComplete={false}
                  claimId={claim.id}
                />
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-slate-600">
          You have not claimed any food yet.
        </p>
      )}
    </section>
  );
}
