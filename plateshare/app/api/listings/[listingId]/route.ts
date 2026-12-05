import { NextResponse } from "next/server";

import { getCurrentMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import {
  getAvailableListing,
  listingUpdateSchema,
  removeOwnedListing,
  updateOwnedListing,
} from "@/lib/listings";

export async function GET(
  _request: Request,
  context: { params: Promise<{ listingId: string }> },
) {
  const { listingId } = await context.params;

  try {
    const listing = await getAvailableListing(listingId);

    if (!listing) {
      return NextResponse.json(
        { error: "This listing is not available." },
        { status: 404 },
      );
    }

    return NextResponse.json({ listing });
  } catch (error) {
    console.error("Public listing detail lookup failed.", error);
    return NextResponse.json(
      { error: "Listing details are temporarily unavailable." },
      { status: 503 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ listingId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Sign in to edit a listing." }, { status: 401 });
  }

  const { listingId } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { ownerId: true, status: true },
  });
  if (!existing) return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  if (existing.ownerId !== member.id) {
    return NextResponse.json({ error: "Only the listing owner can edit it." }, { status: 403 });
  }
  if (existing.status === "REMOVED") {
    return NextResponse.json({ error: "Removed listings cannot be edited." }, { status: 409 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }
  const parsed = listingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Review the listing fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const updated = await updateOwnedListing(listingId, member.id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Listing could not be updated." }, { status: 409 });
    return NextResponse.json({ updated: true });
  } catch (error) {
    console.error("Listing update failed.", error);
    return NextResponse.json({ error: "Listing update is temporarily unavailable." }, { status: 503 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ listingId: string }> },
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Sign in to remove a listing." }, { status: 401 });
  }

  const { listingId } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { ownerId: true },
  });
  if (!existing) return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  if (existing.ownerId !== member.id) {
    return NextResponse.json({ error: "Only the listing owner can remove it." }, { status: 403 });
  }

  let confirmActiveClaim = false;
  const rawBody = await request.text();
  if (rawBody) {
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
    }
    if (
      typeof body === "object" &&
      body !== null &&
      "confirmActiveClaim" in body &&
      typeof body.confirmActiveClaim === "boolean"
    ) {
      confirmActiveClaim = body.confirmActiveClaim;
    }
  }

  try {
    const result = await removeOwnedListing(listingId, member.id, confirmActiveClaim);
    if (result.status === "confirmation_required") {
      return NextResponse.json(
        { error: "This listing has an active claim. Confirm cancellation before removing it.", confirmationRequired: true },
        { status: 409 },
      );
    }
    if (result.status === "not_found") {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }
    return NextResponse.json({ removed: true });
  } catch (error) {
    console.error("Listing removal failed.", error);
    return NextResponse.json({ error: "Listing removal is temporarily unavailable." }, { status: 503 });
  }
}
