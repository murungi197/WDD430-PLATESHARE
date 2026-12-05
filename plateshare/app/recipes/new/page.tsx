import Link from "next/link";

import { RecipeForm } from "@/components/recipe-form";
import { requireMember } from "@/lib/authz";

export default async function NewRecipePage() {
  await requireMember("/recipes/new");
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-9">
        <Link className="text-sm font-semibold text-emerald-800 underline" href="/recipes">Back to recipes</Link>
        <h1 className="mb-7 mt-4 text-3xl font-semibold tracking-tight text-slate-950">Share a recipe</h1>
        <RecipeForm />
      </section>
    </main>
  );
}
