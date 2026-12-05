"use server";

import { redirect } from "next/navigation";

import { requireMember } from "@/lib/authz";
import { createListing, listingCreateSchema } from "@/lib/listings";

export type ListingCreateState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createListingAction(
  _previousState: ListingCreateState,
  formData: FormData,
): Promise<ListingCreateState> {
  const member = await requireMember();
  const values = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? ""),
    quantity: String(formData.get("quantity") ?? ""),
    foodDetails: String(formData.get("foodDetails") ?? ""),
    allergenInfo: String(formData.get("allergenInfo") ?? ""),
    pickupStartsAt: String(formData.get("pickupStartsAt") ?? ""),
    pickupEndsAt: String(formData.get("pickupEndsAt") ?? ""),
    pickupAddress: String(formData.get("pickupAddress") ?? ""),
    pickupInstructions: String(formData.get("pickupInstructions") ?? ""),
  };
  const parsed = listingCreateSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: "error",
      message: "Review the highlighted fields.",
      fieldErrors,
      values,
    };
  }

  try {
    const listing = await createListing(member.id, parsed.data);
    redirect(`/listings/${listing.id}?created=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    console.error("Listing creation failed.", error);
    return {
      status: "error",
      message: "Listing creation is temporarily unavailable. Please try again.",
      values,
    };
  }
}
