import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { mealPlanSchema, saveMealPlanSlot } from "@/lib/recipes";

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to plan meals." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const parsed = mealPlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a valid recipe, date, and meal.", fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const recipe = await prisma.recipe.findUnique({ where: { id: parsed.data.recipeId }, select: { id: true } });
  if (!recipe) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  try {
    await saveMealPlanSlot(member.id, parsed.data);
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Meal plan slot save failed.", error);
    return NextResponse.json({ error: "Meal plan is temporarily unavailable." }, { status: 503 });
  }
}
