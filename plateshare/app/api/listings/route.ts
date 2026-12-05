import { NextResponse } from "next/server";

import { createListing, getAvailableListings, listingCreateSchema, parseBrowseFilters } from "@/lib/listings";
import { getCurrentMember } from "@/lib/authz";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const parsedFilters = parseBrowseFilters({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  });

  if (!parsedFilters.success) {
    return NextResponse.json(
      { error: "The search filters are invalid." },
      { status: 400 },
    );
  }

  try {
    const page = Number(searchParams.get("page") ?? "1");
    const result = await getAvailableListings(
      parsedFilters.data,
      Number.isFinite(page) ? page : 1,
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Public listing search failed.", error);
    return NextResponse.json(
      { error: "Listings are temporarily unavailable." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json(
      { error: "Sign in to create a listing." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = listingCreateSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Review the highlighted fields.", fieldErrors },
      { status: 400 },
    );
  }

  try {
    const listing = await createListing(member.id, parsed.data);
    return NextResponse.json({ listing: { id: listing.id } }, { status: 201 });
  } catch (error) {
    console.error("Listing creation failed.", error);
    return NextResponse.json(
      { error: "Listing creation is temporarily unavailable." },
      { status: 503 },
    );
  }
}
