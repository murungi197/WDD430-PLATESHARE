import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community guidelines",
  description: "Safety, respect, and responsible sharing guidelines for PlateShare.",
};

export default function CommunityGuidelinesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Community guidelines</h1>
        <div className="mt-6 space-y-6 leading-7 text-slate-700">
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Share responsibly</h2>
            <p>Post accurate descriptions, realistic quantities, and honest pickup windows. Remove listings that are no longer available.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Keep people safe</h2>
            <p>Do not share unsafe food, conceal known allergens, or misrepresent storage and handling. Prepared food sharing should follow local food-safety rules.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Respect and privacy</h2>
            <p>Treat members respectfully. Use private pickup details only for an agreed handoff and do not publish another member&apos;s address or contact information.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Follow through on claims</h2>
            <p>Only claim food you can collect during the pickup window. Cancel promptly if plans change so the listing can return to the community.</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Report concerns</h2>
            <p>Use the report control on listings and recipes for misleading, inappropriate, unsafe, spam, or other concerning content.</p>
          </section>
        </div>
      </article>
    </main>
  );
}
