import Link from "next/link";
import { connection } from "next/server";

import { RecipeCard } from "@/components/recipe-card";
import { requireMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export default async function FavoriteRecipesPage() {
  await connection();
  const member = await requireMember("/recipes/favorites");
  const recipes = await prisma.recipe.findMany({
    where: { favorites: { some: { memberId: member.id } } },
    select: {
      id: true,
      title: true,
      description: true,
      prepMinutes: true,
      servings: true,
      owner: { select: { name: true } },
      _count: { select: { favorites: true } },
    },
    orderBy: { title: "asc" },
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">Your collection</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Favorite recipes</h1>
      {recipes.length ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{recipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
      ) : (
        <div className="mt-7 rounded-2xl bg-white p-7">
          <p className="text-slate-600">Recipes you save will be collected here.</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-emerald-800 underline" href="/recipes">Discover recipes</Link>
        </div>
      )}
    </main>
  );
}
