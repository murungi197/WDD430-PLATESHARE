import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ entryId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to update your plan." }, { status: 401 });
  const { entryId } = await context.params;
  try {
    const deleted = await prisma.mealPlanEntry.deleteMany({
      where: { id: entryId, memberId: member.id },
    });
    if (deleted.count === 0) return NextResponse.json({ error: "Plan slot not found." }, { status: 404 });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Meal plan slot removal failed.", error);
    return NextResponse.json({ error: "Plan slot could not be removed." }, { status: 503 });
  }
}
