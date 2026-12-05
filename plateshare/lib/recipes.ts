import "server-only";

import { z } from "zod";

import { MealSlot, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const recipeInputSchema = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters.").max(120),
  description: z.string().trim().min(10, "Describe the recipe.").max(1000),
  ingredients: z.string().trim().min(5, "Add at least one ingredient.").max(6000),
  instructions: z.string().trim().min(10, "Add preparation instructions.").max(12000),
  prepMinutes: z.coerce.number().int().min(1).max(1440),
  servings: z.coerce.number().int().min(1).max(100),
});

export type RecipeInput = z.infer<typeof recipeInputSchema>;

const publicRecipeSelect = {
  id: true,
  title: true,
  description: true,
  ingredients: true,
  instructions: true,
  prepMinutes: true,
  servings: true,
  createdAt: true,
  ownerId: true,
  owner: { select: { name: true } },
  _count: { select: { favorites: true } },
} satisfies Prisma.RecipeSelect;

export async function getRecipes(
  q = "",
  memberId?: string,
  page = 1,
  pageSize = 12,
) {
  const search = q.trim();
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(50, Math.max(1, pageSize));
  const where: Prisma.RecipeWhereInput | undefined = search
    ? {
        OR: [
          { title: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { description: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { ingredients: { contains: search, mode: Prisma.QueryMode.insensitive } },
        ],
      }
    : undefined;
  const [recipes, total] = await prisma.$transaction([
    prisma.recipe.findMany({
      where,
      select: publicRecipeSelect,
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    }),
    prisma.recipe.count({ where }),
  ]);

  if (!memberId || recipes.length === 0) {
    return {
      recipes: recipes.map((recipe) => ({ ...recipe, isFavorite: false })),
      pagination: {
        page: safePage,
        pageSize: safePageSize,
        total,
        pages: Math.max(1, Math.ceil(total / safePageSize)),
      },
    };
  }
  const favorites = await prisma.recipeFavorite.findMany({
    where: { memberId, recipeId: { in: recipes.map(({ id }) => id) } },
    select: { recipeId: true },
  });
  const favoriteIds = new Set(favorites.map(({ recipeId }) => recipeId));
  return {
    recipes: recipes.map((recipe) => ({
      ...recipe,
      isFavorite: favoriteIds.has(recipe.id),
    })),
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total,
      pages: Math.max(1, Math.ceil(total / safePageSize)),
    },
  };
}

export async function getRecipe(id: string) {
  return prisma.recipe.findUnique({
    where: { id },
    select: publicRecipeSelect,
  });
}

export async function getMemberRecipe(id: string, memberId: string) {
  return prisma.recipe.findFirst({
    where: { id, ownerId: memberId },
    select: {
      id: true,
      title: true,
      description: true,
      ingredients: true,
      instructions: true,
      prepMinutes: true,
      servings: true,
    },
  });
}

export async function createRecipe(ownerId: string, input: RecipeInput) {
  return prisma.recipe.create({
    data: { ...input, ownerId },
    select: { id: true },
  });
}

export async function updateRecipe(
  recipeId: string,
  ownerId: string,
  input: RecipeInput,
) {
  const updated = await prisma.recipe.updateMany({
    where: { id: recipeId, ownerId },
    data: input,
  });
  return updated.count === 1;
}

export async function deleteRecipe(recipeId: string, ownerId: string) {
  const deleted = await prisma.recipe.deleteMany({
    where: { id: recipeId, ownerId },
  });
  return deleted.count === 1;
}

export async function setRecipeFavorite(
  recipeId: string,
  memberId: string,
  favorited: boolean,
) {
  if (favorited) {
    await prisma.recipeFavorite.upsert({
      where: { memberId_recipeId: { memberId, recipeId } },
      create: { memberId, recipeId },
      update: {},
    });
  } else {
    await prisma.recipeFavorite.deleteMany({ where: { memberId, recipeId } });
  }
}

export const mealPlanSchema = z.object({
  recipeId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  slot: z.enum(MealSlot),
}).superRefine(({ date }, ctx) => {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    ctx.addIssue({ code: "custom", path: ["date"], message: "Choose a valid date." });
  }
});

export async function saveMealPlanSlot(
  memberId: string,
  input: z.infer<typeof mealPlanSchema>,
) {
  const date = new Date(`${input.date}T00:00:00.000Z`);
  return prisma.mealPlanEntry.upsert({
    where: {
      memberId_date_slot: { memberId, date, slot: input.slot },
    },
    create: { memberId, recipeId: input.recipeId, date, slot: input.slot },
    update: { recipeId: input.recipeId },
  });
}
