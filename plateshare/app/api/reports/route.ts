import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

const reportSchema = z.object({
  target: z.enum(["LISTING", "RECIPE"]),
  targetId: z.string().min(1).max(191),
  reason: z.enum([
    "INAPPROPRIATE",
    "MISLEADING",
    "UNSAFE",
    "SPAM",
    "OTHER",
  ]),
  details: z.string().trim().max(1000).optional(),
});

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json(
      { error: "Sign in to report this content." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Review the report fields." },
      { status: 400 },
    );
  }

  try {
    if (parsed.data.target === "LISTING") {
      const listing = await prisma.listing.findUnique({
        where: { id: parsed.data.targetId },
        select: { id: true },
      });
      if (!listing) {
        return NextResponse.json({ error: "Listing not found." }, { status: 404 });
      }
      const existing = await prisma.report.findFirst({
        where: {
          reporterId: member.id,
          listingId: listing.id,
          status: "OPEN",
        },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { error: "You have already reported this listing." },
          { status: 409 },
        );
      }
      await prisma.report.create({
        data: {
          reporterId: member.id,
          target: "LISTING",
          listingId: listing.id,
          reason: parsed.data.reason,
          details: parsed.data.details || null,
        },
      });
    } else {
      const recipe = await prisma.recipe.findUnique({
        where: { id: parsed.data.targetId },
        select: { id: true },
      });
      if (!recipe) {
        return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
      }
      const existing = await prisma.report.findFirst({
        where: {
          reporterId: member.id,
          recipeId: recipe.id,
          status: "OPEN",
        },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { error: "You have already reported this recipe." },
          { status: 409 },
        );
      }
      await prisma.report.create({
        data: {
          reporterId: member.id,
          target: "RECIPE",
          recipeId: recipe.id,
          reason: parsed.data.reason,
          details: parsed.data.details || null,
        },
      });
    }

    return NextResponse.json({ reported: true }, { status: 201 });
  } catch (error) {
    console.error("Content report failed.", error);
    return NextResponse.json(
      { error: "The report could not be submitted." },
      { status: 503 },
    );
  }
}
