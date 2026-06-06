import { Types } from "mongoose";
import { UserActivity } from "../../models/UserActivity.js";
import { UserPreferenceProfile } from "../../models/UserPreferenceProfile.js";
import { User } from "../../models/User.js";
import { Listing } from "../../models/Listing.js";
import { matchRoomsFromQuery } from "./roomMatchService.js";
import { parseRoomQueryRules } from "./queryParserService.js";

export async function trackActivity(
  userId: string,
  type: "search" | "view_listing" | "save_listing" | "contact_unlock" | "booking",
  listingId?: string,
  metadata?: Record<string, unknown>
) {
  await UserActivity.create({ userId, type, listingId, metadata });

  let profile = await UserPreferenceProfile.findOne({ userId });
  if (!profile) {
    profile = await UserPreferenceProfile.create({ userId });
  }

  profile.lastActiveAt = new Date();

  if (type === "search" && metadata?.query) {
    const parsed = parseRoomQueryRules(String(metadata.query));
    profile.searchHistory = [
      { query: String(metadata.query), parsed: parsed as unknown as Record<string, unknown>, at: new Date() },
      ...profile.searchHistory.slice(0, 49),
    ];
    if (parsed.city && !profile.preferredCities.includes(parsed.city)) {
      profile.preferredCities.push(parsed.city);
    }
    if (parsed.maxBudget) profile.maxBudget = parsed.maxBudget;
    if (parsed.foodIncluded) profile.prefersFoodIncluded = true;
    if (parsed.furnished) profile.prefersFurnished = true;
    if (parsed.nearMetro) {
      profile.prefersNearMetro = true;
      profile.maxMetroDistanceKm = parsed.maxMetroDistanceKm ?? 2;
    }
  }

  if (type === "view_listing" && listingId) {
    const oid = new Types.ObjectId(listingId);
    if (!profile.viewedListingIds.some((id) => id.equals(oid))) {
      profile.viewedListingIds.unshift(oid);
      profile.viewedListingIds = profile.viewedListingIds.slice(0, 100);
    }
  }

  if (type === "save_listing" && listingId) {
    const listing = await Listing.findById(listingId);
    if (listing) {
      if (!profile.preferredCities.includes(listing.city)) {
        profile.preferredCities.push(listing.city);
      }
      if (listing.locality && !profile.preferredLocalities.includes(listing.locality)) {
        profile.preferredLocalities.push(listing.locality);
      }
      if (listing.foodIncluded) profile.prefersFoodIncluded = true;
    }
  }

  await profile.save();
}

export async function getPersonalizedRecommendations(userId: string, limit = 8) {
  const profile = await UserPreferenceProfile.findOne({ userId });
  const user = await User.findById(userId);
  const savedIds = user?.savedListings?.map((id) => id.toString()) ?? [];

  const recentSearches = profile?.searchHistory?.slice(0, 3) ?? [];
  const syntheticQuery =
    recentSearches[0]?.query ??
    [
      profile?.preferredCities[0] ? `PG in ${profile.preferredCities[0]}` : "",
      profile?.maxBudget ? `under ₹${profile.maxBudget}` : "",
      profile?.prefersFoodIncluded ? "food included" : "",
      profile?.prefersNearMetro ? "near metro" : "",
    ]
      .filter(Boolean)
      .join(" ");

  if (!syntheticQuery) {
    const listings = await Listing.find({ isActive: true })
      .sort({ isFeatured: -1, averageRating: -1 })
      .limit(limit);
    return {
      source: "popular" as const,
      matches: listings.map((l) => ({
        listing: { id: l._id.toString(), title: l.title, rent: l.rent, city: l.city, images: l.images },
        matchScore: 70,
        reasons: ["Popular listing"],
        concerns: [],
      })),
    };
  }

  const { matches, parsed } = await matchRoomsFromQuery(syntheticQuery, userId, limit);

  const boosted = matches.map((m) => {
    const id = (m.listing as { id?: string }).id;
    let bonus = 0;
    if (id && savedIds.includes(id)) bonus += 5;
    return { ...m, matchScore: Math.min(99, m.matchScore + bonus) };
  });

  boosted.sort((a, b) => b.matchScore - a.matchScore);

  return {
    source: "personalized" as const,
    syntheticQuery,
    parsed,
    matches: boosted,
  };
}
