import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters.").max(80),
});

export async function PATCH(request: Request) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Enter a valid name." }, { status: 400 });
  }

  try {
    const updated = await prisma.member.update({
      where: { id: member.id },
      data: { name: parsed.data.name },
      select: { name: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Profile update failed.", error);
    return NextResponse.json({ error: "Profile update is temporarily unavailable." }, { status: 503 });
  }
}
