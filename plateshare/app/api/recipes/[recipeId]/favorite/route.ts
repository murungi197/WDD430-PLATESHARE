import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { setRecipeFavorite } from "@/lib/recipes";

export async function PUT(
  request: Request,
  context: { params: Promise<{ recipeId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to save recipes." }, { status: 401 });
  const { recipeId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !("favorited" in body) ||
    typeof body.favorited !== "boolean"
  ) {
    return NextResponse.json({ error: "Choose whether to save this recipe." }, { status: 400 });
  }
  const exists = await prisma.recipe.findUnique({ where: { id: recipeId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  try {
    await setRecipeFavorite(recipeId, member.id, body.favorited);
    return NextResponse.json({ favorited: body.favorited });
  } catch (error) {
    console.error("Recipe favorite update failed.", error);
    return NextResponse.json({ error: "Recipe could not be saved." }, { status: 503 });
  }
}
