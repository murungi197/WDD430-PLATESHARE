import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using PlateShare.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Terms</h1>
        <div className="mt-6 space-y-5 leading-7 text-slate-700">
          <p>PlateShare is a community coordination platform. Members are responsible for the accuracy of listings and recipes and for following applicable food-safety laws.</p>
          <p>Listing food does not guarantee safety, suitability, freshness, or allergen absence. Claimants should inspect food and ask the owner appropriate safety questions before accepting it.</p>
          <p>Do not use the service to share illegal, unsafe, misleading, or inappropriate content. The platform may remove content or restrict accounts when necessary to protect the community.</p>
          <p>Before public launch, a qualified reviewer should replace this short notice with jurisdiction-specific terms covering liability, acceptable use, disputes, and account termination.</p>
        </div>
      </article>
    </main>
  );
}
