import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How PlateShare handles account and sharing information.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950">Privacy</h1>
        <div className="mt-6 space-y-5 leading-7 text-slate-700">
          <p>PlateShare stores account, listing, recipe, favorite, claim, meal-plan, and report information needed to provide the service.</p>
          <p>Pickup addresses and instructions are disclosed only to the listing owner and the member with the active claim. Public listing views do not show private pickup details.</p>
          <p>Before public launch, the deployment owner should publish a jurisdiction-specific privacy policy describing retention periods, cookies, analytics, processors, legal bases, access requests, and deletion procedures.</p>
        </div>
      </article>
    </main>
  );
}
