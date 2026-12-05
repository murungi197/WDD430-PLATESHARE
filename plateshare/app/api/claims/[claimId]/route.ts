import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { cancelActiveClaim, completeActiveClaim } from "@/lib/listings";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ claimId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json(
      { error: "Sign in to manage this claim." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("action" in body) ||
    !["cancel", "complete"].includes(String(body.action))
  ) {
    return NextResponse.json(
      { error: "Choose cancel or complete as the claim action." },
      { status: 400 },
    );
  }

  const { claimId } = await context.params;
  try {
    const result =
      body.action === "cancel"
        ? await cancelActiveClaim(claimId, member.id)
        : await completeActiveClaim(claimId, member.id);

    if (result.status === "not_found") {
      return NextResponse.json({ error: "Claim not found." }, { status: 404 });
    }
    if (result.status === "forbidden") {
      return NextResponse.json(
        { error: "You cannot manage this claim." },
        { status: 403 },
      );
    }
    if (result.status === "not_active") {
      return NextResponse.json(
        { error: "This claim is no longer active." },
        { status: 409 },
      );
    }

    return NextResponse.json({ status: result.status });
  } catch (error) {
    console.error("Claim update failed.", error);
    return NextResponse.json(
      { error: "Claim management is temporarily unavailable." },
      { status: 503 },
    );
  }
}
