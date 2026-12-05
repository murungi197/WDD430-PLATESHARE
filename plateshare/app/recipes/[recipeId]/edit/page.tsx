import { connection } from "next/server";
import { notFound } from "next/navigation";

import { RecipeForm } from "@/components/recipe-form";
import { requireMember } from "@/lib/authz";
import { getMemberRecipe } from "@/lib/recipes";

type EditRecipeProps = { params: Promise<{ recipeId: string }> };

export default async function EditRecipePage({ params }: EditRecipeProps) {
  const { recipeId } = await params;
  await connection();
  const member = await requireMember(`/recipes/${recipeId}/edit`);
  const recipe = await getMemberRecipe(recipeId, member.id);
  if (!recipe) notFound();
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
      <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-9">
        <h1 className="mb-7 text-3xl font-semibold tracking-tight text-slate-950">Edit your recipe</h1>
        <RecipeForm recipe={recipe} />
      </section>
    </main>
  );
}
