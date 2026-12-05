import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { deleteRecipe, getRecipe, recipeInputSchema, updateRecipe } from "@/lib/recipes";

type RouteContext = { params: Promise<{ recipeId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { recipeId } = await context.params;
  try {
    const recipe = await getRecipe(recipeId);
    if (!recipe) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
    const member = await getCurrentMember();
    const isFavorite = member
      ? Boolean(await prisma.recipeFavorite.findUnique({
          where: { memberId_recipeId: { memberId: member.id, recipeId } },
          select: { recipeId: true },
        }))
      : false;
    return NextResponse.json({ recipe, isFavorite, isOwner: member?.id === recipe.ownerId });
  } catch (error) {
    console.error("Recipe detail lookup failed.", error);
    return NextResponse.json({ error: "Recipe details are temporarily unavailable." }, { status: 503 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to edit this recipe." }, { status: 401 });
  const { recipeId } = await context.params;
  const existing = await prisma.recipe.findUnique({ where: { id: recipeId }, select: { ownerId: true } });
  if (!existing) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  if (existing.ownerId !== member.id) return NextResponse.json({ error: "Only the recipe author can edit it." }, { status: 403 });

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
    const updated = await updateRecipe(recipeId, member.id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Recipe could not be updated." }, { status: 404 });
    return NextResponse.json({ updated: true });
  } catch (error) {
    console.error("Recipe update failed.", error);
    return NextResponse.json({ error: "Recipe could not be updated." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to remove this recipe." }, { status: 401 });
  const { recipeId } = await context.params;
  const existing = await prisma.recipe.findUnique({ where: { id: recipeId }, select: { ownerId: true } });
  if (!existing) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  if (existing.ownerId !== member.id) return NextResponse.json({ error: "Only the recipe author can remove it." }, { status: 403 });
  try {
    const deleted = await deleteRecipe(recipeId, member.id);
    if (!deleted) return NextResponse.json({ error: "Recipe could not be removed." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Recipe removal failed.", error);
    return NextResponse.json({ error: "Recipe could not be removed." }, { status: 503 });
  }
}
