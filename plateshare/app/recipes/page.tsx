import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { RecipeCard } from "@/components/recipe-card";
import { getCurrentMember } from "@/lib/authz";
import { getRecipes } from "@/lib/recipes";

export const metadata: Metadata = {
  title: "Community recipes",
  description: "Discover, search, save, and plan recipes shared by the PlateShare community.",
};

type RecipesPageProps = {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
};

export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  await connection();
  const params = await searchParams;
  const { q, page: pageParam } = params;
  const query = Array.isArray(q) ? q[0] ?? "" : q ?? "";
  const pageValue = Array.isArray(pageParam) ? pageParam[0] : pageParam;
  const requestedPage = Number(pageValue ?? "1");
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const member = await getCurrentMember();
  const result = await getRecipes(query, member?.id, page);
  const recipes = result.recipes;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">From our community</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Recipes worth keeping</h1>
          <p className="mt-3 max-w-2xl text-slate-600">Find a new favorite, save it to your collection, or add it to this week’s meal plan.</p>
        </div>
        {member ? (
          <Link className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white" href="/recipes/new">Share a recipe</Link>
        ) : (
          <Link className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white" href="/sign-in?next=%2Frecipes%2Fnew">Sign in to share</Link>
        )}
      </div>
      <form action="/recipes" className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row" method="get">
        <label className="sr-only" htmlFor="recipe-search">Search recipes</label>
        <input className="form-input" id="recipe-search" maxLength={100} name="q" placeholder="Search recipe titles, ingredients, or descriptions" defaultValue={query} type="search" />
        <button className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white" type="submit">Search</button>
        {query ? <Link className="rounded-xl px-4 py-3 text-center text-sm font-semibold text-emerald-900 underline" href="/recipes">Clear</Link> : null}
      </form>
      {recipes.length ? (
        <>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}
          </div>
          {result.pagination.pages > 1 ? (
            <nav aria-label="Recipe pages" className="mt-8 flex justify-center gap-2">
              {Array.from({ length: result.pagination.pages }, (_, index) => index + 1).map((pageNumber) => (
                <Link
                  className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                    pageNumber === result.pagination.page
                      ? "border-emerald-800 bg-emerald-800 text-white"
                      : "border-slate-300 bg-white text-slate-800"
                  }`}
                  href={`/recipes?${new URLSearchParams({
                    ...(query ? { q: query } : {}),
                    page: String(pageNumber),
                  }).toString()}`}
                  key={pageNumber}
                >
                  {pageNumber}
                </Link>
              ))}
            </nav>
          ) : null}
        </>
      ) : (
        <div className="mt-7 rounded-3xl border border-dashed border-emerald-900/20 bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-semibold">{query ? "No recipes matched that search" : "The recipe collection is just getting started"}</h2>
          <p className="mt-2 text-sm text-slate-600">{query ? "Try another ingredient or clear your search." : "Share a well-loved recipe with the community."}</p>
          {query ? <Link className="mt-4 inline-flex text-sm font-semibold text-emerald-800 underline" href="/recipes">Clear search</Link> : null}
        </div>
      )}
    </main>
  );
}
