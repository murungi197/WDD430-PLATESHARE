import "server-only";

import { z } from "zod";

import {
  ClaimStatus,
  ListingCategory,
  ListingStatus,
} from "@/generated/prisma/client";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const listingCreateSchema = z.object({
  title: z.string().trim().min(3, "Enter at least 3 characters.").max(120),
  description: z.string().trim().min(10, "Enter at least 10 characters.").max(2000),
  category: z.enum(ListingCategory),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole-number quantity.")
    .refine((value) => Number(value) > 0 && Number(value) <= 10000, "Enter a quantity from 1 to 10,000."),
  foodDetails: z.string().trim().min(3, "Enter food details.").max(1000),
  allergenInfo: z.string().trim().min(3, "Enter allergen information, or type \"None\".").max(1000),
  pickupStartsAt: z.string().trim().min(1, "Choose a pickup start time."),
  pickupEndsAt: z.string().trim().min(1, "Choose a pickup end time."),
  pickupAddress: z.string().trim().min(5, "Enter the pickup address.").max(500),
  pickupInstructions: z.string().trim().max(1000).optional(),
}).superRefine((value, ctx) => {
  const startsAt = new Date(value.pickupStartsAt);
  const endsAt = new Date(value.pickupEndsAt);

  if (!Number.isFinite(startsAt.getTime())) {
    ctx.addIssue({ code: "custom", path: ["pickupStartsAt"], message: "Enter a valid pickup start time." });
  }
  if (!Number.isFinite(endsAt.getTime())) {
    ctx.addIssue({ code: "custom", path: ["pickupEndsAt"], message: "Enter a valid pickup end time." });
  }
  if (Number.isFinite(endsAt.getTime()) && endsAt <= new Date()) {
    ctx.addIssue({ code: "custom", path: ["pickupEndsAt"], message: "The pickup cutoff must be in the future." });
  }
  if (
    Number.isFinite(startsAt.getTime()) &&
    Number.isFinite(endsAt.getTime()) &&
    endsAt <= startsAt
  ) {
    ctx.addIssue({ code: "custom", path: ["pickupEndsAt"], message: "The pickup end must be after the start." });
  }
});

export type ListingCreateInput = z.infer<typeof listingCreateSchema>;
export const listingUpdateSchema = listingCreateSchema;

export const listingCategories = [
  { value: ListingCategory.PRODUCE, label: "Produce" },
  { value: ListingCategory.BAKERY, label: "Bakery" },
  { value: ListingCategory.DAIRY, label: "Dairy" },
  { value: ListingCategory.PANTRY, label: "Pantry" },
  { value: ListingCategory.PREPARED, label: "Prepared food" },
  { value: ListingCategory.OTHER, label: "Other" },
] as const;

const browseFilterSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(ListingCategory).optional(),
});

export type BrowseFilters = z.infer<typeof browseFilterSchema>;

export const publicListingSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  quantity: true,
  foodDetails: true,
  allergenInfo: true,
  pickupStartsAt: true,
  pickupEndsAt: true,
  status: true,
} satisfies Prisma.ListingSelect;

export function parseBrowseFilters(input: {
  q?: string;
  category?: string;
}) {
  return browseFilterSchema.safeParse({
    q: input.q?.trim() || undefined,
    category: input.category || undefined,
  });
}

function availableListingWhere(
  filters: BrowseFilters,
  now: Date,
): Prisma.ListingWhereInput {
  return {
    status: ListingStatus.AVAILABLE,
    pickupEndsAt: { gt: now },
    claims: { none: { status: "ACTIVE" } },
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
            { foodDetails: { contains: filters.q, mode: "insensitive" } },
            { allergenInfo: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function getAvailableListings(
  filters: BrowseFilters,
  page = 1,
  pageSize = 12,
) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(50, Math.max(1, pageSize));
  const where = availableListingWhere(filters, new Date());
  const [listings, total] = await prisma.$transaction([
    prisma.listing.findMany({
      where,
      select: publicListingSelect,
      orderBy: [{ pickupStartsAt: "asc" }, { createdAt: "desc" }],
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    }),
    prisma.listing.count({ where }),
  ]);
  return {
    listings,
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total,
      pages: Math.max(1, Math.ceil(total / safePageSize)),
    },
  };
}

export async function getAvailableListing(id: string) {
  return prisma.listing.findFirst({
    where: {
      id,
      ...availableListingWhere({}, new Date()),
    },
    select: publicListingSelect,
  });
}

export async function createListing(ownerId: string, input: ListingCreateInput) {
  return prisma.listing.create({
    data: {
      ownerId,
      title: input.title,
      description: input.description,
      category: input.category,
      quantity: input.quantity,
      foodDetails: input.foodDetails,
      allergenInfo: input.allergenInfo,
      pickupStartsAt: new Date(input.pickupStartsAt),
      pickupEndsAt: new Date(input.pickupEndsAt),
      pickupAddress: input.pickupAddress,
      pickupInstructions: input.pickupInstructions || null,
      status: ListingStatus.AVAILABLE,
    },
  });
}

export async function getListingForPage(id: string, memberId: string | null) {
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      ...publicListingSelect,
      ownerId: true,
      owner: { select: { name: true } },
      pickupAddress: true,
      pickupInstructions: true,
      claims: {
        where: { status: ClaimStatus.ACTIVE },
        select: { id: true, claimantId: true, claimant: { select: { name: true } } },
        take: 1,
      },
    },
  });

  if (!listing || listing.status === ListingStatus.REMOVED) return null;
  const activeClaim = listing.claims[0] ?? null;
  const isOwner = memberId === listing.ownerId;
  const isClaimant = memberId !== null && activeClaim?.claimantId === memberId;

  if (listing.status === ListingStatus.CLAIMED && !isOwner && !isClaimant) {
    return null;
  }
  if (
    listing.status === ListingStatus.AVAILABLE &&
    listing.pickupEndsAt <= new Date()
  ) {
    return null;
  }

  const publicDetails = {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    quantity: listing.quantity,
    foodDetails: listing.foodDetails,
    allergenInfo: listing.allergenInfo,
    pickupStartsAt: listing.pickupStartsAt,
    pickupEndsAt: listing.pickupEndsAt,
    status: listing.status,
    ownerId: listing.ownerId,
    owner: listing.owner,
  };
  return {
    ...publicDetails,
    isOwner,
    isClaimant,
    activeClaimId: activeClaim?.id ?? null,
    claimantName: isOwner ? activeClaim?.claimant.name ?? null : null,
    pickupDetails:
      isOwner || isClaimant
        ? {
            pickupAddress: listing.pickupAddress,
            pickupInstructions: listing.pickupInstructions,
          }
        : null,
  };
}

export async function claimAvailableListing(listingId: string, memberId: string) {
  return prisma.$transaction(async (transaction) => {
    const listing = await transaction.listing.findUnique({
      where: { id: listingId },
      select: { ownerId: true },
    });
    if (!listing) return { status: "unavailable" as const };
    if (listing.ownerId === memberId) return { status: "owner" as const };

    const existingClaim = await transaction.claim.findFirst({
      where: { listingId, status: ClaimStatus.ACTIVE },
      select: { id: true, claimantId: true },
    });
    if (existingClaim) {
      return existingClaim.claimantId === memberId
        ? { status: "claimed" as const, claimId: existingClaim.id }
        : { status: "unavailable" as const };
    }

    const updated = await transaction.listing.updateMany({
      where: {
        id: listingId,
        status: ListingStatus.AVAILABLE,
        pickupEndsAt: { gt: new Date() },
      },
      data: { status: ListingStatus.CLAIMED },
    });
    if (updated.count !== 1) {
      const concurrentClaim = await transaction.claim.findFirst({
        where: { listingId, status: ClaimStatus.ACTIVE },
        select: { id: true, claimantId: true },
      });
      return concurrentClaim?.claimantId === memberId
        ? { status: "claimed" as const, claimId: concurrentClaim.id }
        : { status: "unavailable" as const };
    }

    const claim = await transaction.claim.create({
      data: { listingId, claimantId: memberId },
      select: { id: true },
    });
    return { status: "claimed" as const, claimId: claim.id };
  });
}

export async function cancelActiveClaim(claimId: string, memberId: string) {
  return prisma.$transaction(async (transaction) => {
    const claim = await transaction.claim.findUnique({
      where: { id: claimId },
      select: {
        id: true,
        status: true,
        claimantId: true,
        listing: { select: { id: true, ownerId: true } },
      },
    });

    if (!claim) return { status: "not_found" as const };
    if (claim.claimantId !== memberId && claim.listing.ownerId !== memberId) {
      return { status: "forbidden" as const };
    }
    if (claim.status !== ClaimStatus.ACTIVE) {
      return { status: "not_active" as const };
    }

    await transaction.claim.update({
      where: { id: claim.id },
      data: { status: ClaimStatus.CANCELLED },
    });
    await transaction.listing.update({
      where: { id: claim.listing.id },
      data: { status: ListingStatus.AVAILABLE },
    });

    return { status: "cancelled" as const };
  });
}

export async function completeActiveClaim(claimId: string, ownerId: string) {
  return prisma.$transaction(async (transaction) => {
    const claim = await transaction.claim.findUnique({
      where: { id: claimId },
      select: {
        id: true,
        status: true,
        listing: { select: { id: true, ownerId: true } },
      },
    });

    if (!claim) return { status: "not_found" as const };
    if (claim.listing.ownerId !== ownerId) {
      return { status: "forbidden" as const };
    }
    if (claim.status !== ClaimStatus.ACTIVE) {
      return { status: "not_active" as const };
    }

    await transaction.claim.update({
      where: { id: claim.id },
      data: { status: ClaimStatus.COMPLETED },
    });
    await transaction.listing.update({
      where: { id: claim.listing.id },
      data: { status: ListingStatus.CLAIMED },
    });

    return { status: "completed" as const };
  });
}

export async function updateOwnedListing(
  listingId: string,
  ownerId: string,
  input: ListingCreateInput,
) {
  const result = await prisma.listing.updateMany({
    where: { id: listingId, ownerId, status: { not: ListingStatus.REMOVED } },
    data: {
      title: input.title,
      description: input.description,
      category: input.category,
      quantity: input.quantity,
      foodDetails: input.foodDetails,
      allergenInfo: input.allergenInfo,
      pickupStartsAt: new Date(input.pickupStartsAt),
      pickupEndsAt: new Date(input.pickupEndsAt),
      pickupAddress: input.pickupAddress,
      pickupInstructions: input.pickupInstructions || null,
    },
  });
  return result.count === 1;
}

export async function removeOwnedListing(
  listingId: string,
  ownerId: string,
  confirmActiveClaim: boolean,
) {
  return prisma.$transaction(async (transaction) => {
    const lockedListing = await transaction.$queryRaw<{ id: string; status: ListingStatus }[]>`
      SELECT "id", "status"
      FROM "Listing"
      WHERE "id" = ${listingId} AND "ownerId" = ${ownerId}
      FOR UPDATE
    `;
    const listing = lockedListing[0];
    if (!listing) return { status: "not_found" as const };
    if (listing.status === ListingStatus.REMOVED) {
      return { status: "removed" as const };
    }

    const activeClaim = await transaction.claim.findFirst({
      where: { listingId, status: ClaimStatus.ACTIVE },
      select: { id: true },
    });
    if (activeClaim && !confirmActiveClaim) {
      return { status: "confirmation_required" as const };
    }

    if (activeClaim) {
      await transaction.claim.update({
        where: { id: activeClaim.id },
        data: { status: ClaimStatus.CANCELLED },
      });
    }
    await transaction.listing.update({
      where: { id: listingId },
      data: { status: ListingStatus.REMOVED },
    });
    return { status: "removed" as const };
  });
}

export function getCategoryLabel(category: ListingCategory) {
  return (
    listingCategories.find((item) => item.value === category)?.label ?? "Other"
  );
}
