import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { createRecipe, getRecipes, recipeInputSchema } from "@/lib/recipes";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const q = searchParams.get("q")?.trim() ?? "";
  if (q.length > 100) {
    return NextResponse.json({ error: "Search text must be 100 characters or fewer." }, { status: 400 });
  }

  try {
    const member = await getCurrentMember();
    const page = Number(searchParams.get("page") ?? "1");
    return NextResponse.json(
      await getRecipes(q, member?.id, Number.isFinite(page) ? page : 1),
    );
  } catch (error) {
    console.error("Recipe browse failed.", error);
    return NextResponse.json({ error: "Recipes are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Sign in to publish a recipe." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const parsed = recipeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Review the recipe fields.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  try {
    const recipe = await createRecipe(member.id, parsed.data);
    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    console.error("Recipe creation failed.", error);
    return NextResponse.json({ error: "Recipe could not be published." }, { status: 503 });
  }
}
