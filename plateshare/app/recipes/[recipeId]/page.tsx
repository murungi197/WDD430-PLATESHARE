import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { FavoriteRecipeButton } from "@/components/favorite-recipe-button";
import { RecipeDeleteButton } from "@/components/recipe-delete-button";
import { ReportContentButton } from "@/components/report-content-button";
import { getCurrentMember } from "@/lib/authz";
import { getRecipe } from "@/lib/recipes";
import { prisma } from "@/lib/prisma";

type RecipePageProps = { params: Promise<{ recipeId: string }> };

export async function generateMetadata({ params }: RecipePageProps): Promise<Metadata> {
  const { recipeId } = await params;
  const recipe = await getRecipe(recipeId);
  return {
    title: recipe?.title ?? "Recipe not found",
    description: recipe?.description ?? "Explore recipes shared by PlateShare members.",
  };
}

export default async function RecipeDetailPage({ params }: RecipePageProps) {
  const { recipeId } = await params;
  await connection();
  const [member, recipe] = await Promise.all([getCurrentMember(), getRecipe(recipeId)]);
  if (!recipe) notFound();

  const isOwner = member?.id === recipe.ownerId;
  const isFavorite = member
    ? Boolean(await prisma.recipeFavorite.findUnique({
        where: { memberId_recipeId: { memberId: member.id, recipeId } },
        select: { recipeId: true },
      }))
    : false;
  const ingredients = recipe.ingredients.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const instructions = recipe.instructions.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <article className="overflow-hidden rounded-[2rem] border border-emerald-950/10 bg-white shadow-sm">
        <header className="bg-emerald-950 px-6 py-8 text-white sm:px-10 sm:py-10">
          <Link className="text-sm font-semibold text-emerald-100 underline" href="/recipes">Back to recipes</Link>
          <p className="mt-7 text-sm font-semibold text-emerald-200">Shared by {recipe.owner.name}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{recipe.title}</h1>
          <p className="mt-3 text-emerald-100">{recipe.prepMinutes} minutes · {recipe.servings} servings</p>
          <p className="mt-4 max-w-3xl leading-7 text-emerald-50">{recipe.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <FavoriteRecipeButton initialFavorite={isFavorite} recipeId={recipe.id} />
            <Link className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10" href="/planner">Add to weekly plan</Link>
            {isOwner ? <Link className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10" href={`/recipes/${recipe.id}/edit`}>Edit recipe</Link> : null}
            {isOwner ? <RecipeDeleteButton recipeId={recipe.id} /> : null}
          </div>
        </header>
        <div className="grid gap-10 px-6 py-8 sm:px-10 sm:py-10 md:grid-cols-[0.75fr_1.25fr]">
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Ingredients</h2>
            <ul className="mt-4 space-y-3">
              {ingredients.map((ingredient, index) => <li className="flex gap-3 text-sm leading-6 text-slate-700" key={`${index}-${ingredient}`}><span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-emerald-700" />{ingredient}</li>)}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-slate-950">Instructions</h2>
            <ol className="mt-4 space-y-5">
              {instructions.map((instruction, index) => (
                <li className="flex gap-4 text-sm leading-6 text-slate-700" key={`${index}-${instruction}`}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-semibold text-emerald-900">{index + 1}</span>
                  <span className="pt-1">{instruction}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </article>
      <ReportContentButton target="RECIPE" targetId={recipe.id} />
    </main>
  );
}
