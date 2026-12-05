import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { claimAvailableListing } from "@/lib/listings";

export async function POST(
  _request: Request,
  context: { params: Promise<{ listingId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json(
      { error: "Sign in to claim this listing." },
      { status: 401 },
    );
  }

  const { listingId } = await context.params;
  try {
    const result = await claimAvailableListing(listingId, member.id);
    if (result.status === "owner") {
      return NextResponse.json(
        { error: "You cannot claim your own listing." },
        { status: 403 },
      );
    }
    if (result.status === "unavailable") {
      return NextResponse.json(
        { error: "This listing has already been claimed or is no longer available." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { claimId: result.claimId, alreadyClaimed: result.status === "claimed" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Listing claim failed.", error);
    return NextResponse.json(
      { error: "Claiming this listing is temporarily unavailable." },
      { status: 503 },
    );
  }
}
