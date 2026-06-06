import { Listing, IListing } from "../../models/Listing.js";
import { CityInsight } from "../../models/CityInsight.js";
import { CityLandmark } from "../../models/CityLandmark.js";
import { IUserPreferenceProfile } from "../../models/UserPreferenceProfile.js";
import { parseRoomQuery, ParsedRoomQuery } from "./queryParserService.js";
import { vectorSearchListings, buildListingEmbeddingText } from "./embeddingsService.js";
import { maskPhone, maskWhatsApp } from "../../utils/maskContact.js";
import { ContactUnlock } from "../../models/ContactUnlock.js";

export const MATCH_WEIGHTS = {
  budget: 0.2,
  location: 0.14,
  semantic: 0.16,
  metro: 0.1,
  officeCollege: 0.06,
  food: 0.08,
  furnished: 0.04,
  amenities: 0.08,
  safety: 0.06,
  preferences: 0.04,
  behavior: 0.04,
} as const;

export interface FactorScore {
  key: string;
  label: string;
  score: number;
  weight: number;
  matched: boolean;
  detail?: string;
}

export interface RoomMatchResult {
  listing: Record<string, unknown>;
  matchScore: number;
  factors: FactorScore[];
  reasons: string[];
  concerns: string[];
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function scoreBudget(rent: number, max?: number, min?: number): FactorScore {
  if (!max && !min) {
    return {
      key: "budget",
      label: "Budget",
      score: 0.5,
      weight: MATCH_WEIGHTS.budget,
      matched: true,
      detail: "No budget filter",
    };
  }
  if (max && rent > max) {
    const over = (rent - max) / max;
    const score = clamp01(1 - over);
    return {
      key: "budget",
      label: "Budget",
      score,
      weight: MATCH_WEIGHTS.budget,
      matched: score >= 0.6,
      detail: `₹${rent} vs max ₹${max}`,
    };
  }
  if (min && rent < min) {
    return {
      key: "budget",
      label: "Budget",
      score: 0.7,
      weight: MATCH_WEIGHTS.budget,
      matched: true,
      detail: `Below min budget`,
    };
  }
  const headroom = max ? clamp01(1 - rent / max) : 1;
  return {
    key: "budget",
    label: "Budget",
    score: 0.85 + headroom * 0.15,
    weight: MATCH_WEIGHTS.budget,
    matched: true,
    detail: `Within ₹${max ?? "—"} budget`,
  };
}

function scoreLocation(
  listing: IListing,
  parsed: ParsedRoomQuery
): FactorScore {
  let score = 0;
  const parts: string[] = [];

  if (parsed.city && listing.city.toLowerCase() === parsed.city.toLowerCase()) {
    score += 0.5;
    parts.push(parsed.city);
  } else if (!parsed.city) {
    score += 0.3;
  }

  if (parsed.locality && listing.locality?.toLowerCase().includes(parsed.locality.toLowerCase())) {
    score += 0.35;
    parts.push(parsed.locality);
  }

  if (parsed.landmark) {
    const lm = parsed.landmark.toLowerCase();
    const hay = `${listing.address} ${listing.nearLandmark} ${listing.locality} ${listing.title}`.toLowerCase();
    if (hay.includes(lm)) {
      score += 0.35;
      parts.push(`Near ${parsed.landmark}`);
    }
  }

  score = clamp01(score);
  return {
    key: "location",
    label: "Location",
    score,
    weight: MATCH_WEIGHTS.location,
    matched: score >= 0.5,
    detail: parts.join(", ") || listing.locality || listing.city,
  };
}

function scoreMetro(listing: IListing, parsed: ParsedRoomQuery): FactorScore {
  if (!parsed.nearMetro && !parsed.maxMetroDistanceKm) {
    return {
      key: "metro",
      label: "Metro access",
      score: listing.metroDistanceKm != null ? clamp01(1 - listing.metroDistanceKm / 5) : 0.5,
      weight: MATCH_WEIGHTS.metro,
      matched: true,
    };
  }
  const dist = listing.metroDistanceKm ?? 99;
  const max = parsed.maxMetroDistanceKm ?? 2;
  const score = clamp01(1 - dist / (max * 2));
  return {
    key: "metro",
    label: "Metro distance",
    score,
    weight: MATCH_WEIGHTS.metro,
    matched: dist <= max,
    detail:
      dist <= 99
        ? `${Math.round(dist * 1000)}m from metro`
        : listing.nearestMetro ?? "Metro data N/A",
  };
}

function hasAmenity(listing: IListing, key: string): boolean {
  return (listing.amenities ?? []).some((a) => a.toLowerCase().includes(key));
}

export function scoreListing(
  listing: IListing,
  parsed: ParsedRoomQuery,
  semanticSimilarity: number,
  citySafety: number,
  userProfile?: IUserPreferenceProfile | null,
  behaviorBoost = 0
): RoomMatchResult {
  const factors: FactorScore[] = [];

  factors.push(scoreBudget(listing.rent, parsed.maxBudget, parsed.minBudget));
  factors.push(scoreLocation(listing, parsed));

  factors.push({
    key: "semantic",
    label: "Semantic match",
    score: clamp01(semanticSimilarity),
    weight: MATCH_WEIGHTS.semantic,
    matched: semanticSimilarity >= 0.45,
    detail: `${Math.round(semanticSimilarity * 100)}% query relevance`,
  });

  factors.push(scoreMetro(listing, parsed));

  const officeScore =
    listing.officeDistanceKm != null
      ? clamp01(1 - listing.officeDistanceKm / 10)
      : parsed.landmark?.toLowerCase().includes("office")
        ? 0.4
        : 0.55;
  factors.push({
    key: "officeCollege",
    label: "Work / college proximity",
    score: officeScore,
    weight: MATCH_WEIGHTS.officeCollege,
    matched: officeScore >= 0.5,
    detail: listing.nearestOffice ?? listing.nearestCollege ?? undefined,
  });

  if (parsed.foodIncluded !== undefined) {
    const match = listing.foodIncluded === parsed.foodIncluded;
    factors.push({
      key: "food",
      label: "Food",
      score: match ? 1 : 0.15,
      weight: MATCH_WEIGHTS.food,
      matched: match && parsed.foodIncluded,
      detail: listing.foodIncluded ? "Food included" : "No mess",
    });
  } else {
    factors.push({
      key: "food",
      label: "Food",
      score: listing.foodIncluded ? 0.75 : 0.5,
      weight: MATCH_WEIGHTS.food,
      matched: true,
    });
  }

  if (parsed.furnished !== undefined) {
    const match = listing.furnished === parsed.furnished;
    factors.push({
      key: "furnished",
      label: "Furnishing",
      score: match ? 1 : 0.2,
      weight: MATCH_WEIGHTS.furnished,
      matched: match,
    });
  }

  let amenityScore = 0.5;
  const amenityHits: string[] = [];
  if (parsed.wifi && hasAmenity(listing, "wifi")) {
    amenityScore += 0.25;
    amenityHits.push("WiFi");
  }
  if (parsed.ac && hasAmenity(listing, "ac")) {
    amenityScore += 0.25;
    amenityHits.push("AC");
  }
  if (parsed.quiet && (listing.studentFriendly || hasAmenity(listing, "quiet"))) {
    amenityScore += 0.2;
    amenityHits.push("Quiet");
  }
  factors.push({
    key: "amenities",
    label: "Amenities",
    score: clamp01(amenityScore),
    weight: MATCH_WEIGHTS.amenities,
    matched: amenityHits.length > 0,
    detail: amenityHits.join(", ") || undefined,
  });

  const safety = listing.safetyScore ?? citySafety;
  factors.push({
    key: "safety",
    label: "Safety",
    score: clamp01(safety / 10),
    weight: MATCH_WEIGHTS.safety,
    matched: safety >= 7,
    detail: `Safety ${safety}/10`,
  });

  if (userProfile) {
    let prefScore = 0.5;
    if (userProfile.prefersFoodIncluded && listing.foodIncluded) prefScore += 0.2;
    if (userProfile.prefersFurnished && listing.furnished) prefScore += 0.15;
    if (
      userProfile.preferredCities?.some(
        (c) => c.toLowerCase() === listing.city.toLowerCase()
      )
    )
      prefScore += 0.15;
    factors.push({
      key: "preferences",
      label: "Your preferences",
      score: clamp01(prefScore),
      weight: MATCH_WEIGHTS.preferences,
      matched: prefScore >= 0.65,
    });
  }

  if (behaviorBoost > 0) {
    factors.push({
      key: "behavior",
      label: "Activity signal",
      score: clamp01(behaviorBoost),
      weight: MATCH_WEIGHTS.behavior,
      matched: true,
      detail: "Based on your searches & saves",
    });
  }

  const totalWeight = factors.reduce((s, f) => s + f.weight, 0);
  const weighted =
    factors.reduce((s, f) => s + f.score * f.weight, 0) / (totalWeight || 1);

  const matchScore = Math.round(weighted * 100);

  const reasons = factors
    .filter((f) => f.matched && f.score >= 0.6)
    .map((f) => {
      if (f.key === "budget" && f.matched) return "Within budget";
      if (f.key === "food" && listing.foodIncluded) return "Food included";
      if (f.key === "metro" && f.matched) return f.detail ?? "Near metro";
      if (f.key === "safety" && f.score >= 0.7) return "High safety score";
      if (f.key === "location" && f.matched) return f.detail ?? "Good location";
      if (f.key === "semantic" && f.score >= 0.55) return "Matches your search intent";
      if (f.key === "amenities" && f.detail) return f.detail;
      if (f.key === "furnished" && listing.furnished) return "Furnished";
      if (f.key === "preferences") return "Aligns with saved preferences";
      if (f.key === "behavior") return "Similar to listings you engaged with";
      return f.label;
    })
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 6);

  const concerns: string[] = [];
  if (parsed.maxBudget && listing.rent > parsed.maxBudget) {
    concerns.push(`Rent ₹${listing.rent} exceeds budget ₹${parsed.maxBudget}`);
  }
  if (parsed.nearMetro && listing.metroDistanceKm != null && listing.metroDistanceKm > 2) {
    concerns.push("Farther from metro than preferred");
  }
  if (parsed.foodIncluded && !listing.foodIncluded) {
    concerns.push("Food not included");
  }
  if (parsed.quiet && !listing.studentFriendly && !hasAmenity(listing, "quiet")) {
    concerns.push("May not be ideal for quiet study needs");
  }

  return { listing: {}, matchScore, factors, reasons, concerns };
}

async function formatListingPublic(
  listing: IListing,
  userId?: string
): Promise<Record<string, unknown>> {
  const unlocked = userId
    ? await ContactUnlock.exists({ userId, listingId: listing._id })
    : false;

  const base = {
    id: listing._id.toString(),
    title: listing.title,
    description: listing.description,
    rent: listing.rent,
    city: listing.city,
    locality: listing.locality,
    images: listing.images,
    amenities: listing.amenities,
    foodIncluded: listing.foodIncluded,
    furnished: listing.furnished,
    metroDistanceKm: listing.metroDistanceKm,
    nearestMetro: listing.nearestMetro,
    averageRating: listing.averageRating,
    ownerVerified: listing.ownerVerified,
    hasVirtualTour: !!(listing.virtualTourVideo || listing.virtualTour360Url),
    studentFriendly: listing.studentFriendly,
    contactUnlocked: !!unlocked,
  };

  if (unlocked) {
    return {
      ...base,
      ownerPhone: listing.ownerPhone,
      ownerWhatsApp: listing.ownerWhatsApp,
    };
  }
  return {
    ...base,
    maskedPhone: maskPhone(listing.ownerPhone ?? ""),
    maskedWhatsApp: maskWhatsApp(listing.ownerWhatsApp ?? ""),
  };
}

export async function matchRoomsFromQuery(
  query: string,
  userId?: string,
  limit = 10
): Promise<{
  parsed: ParsedRoomQuery;
  matches: RoomMatchResult[];
}> {
  const parsed = await parseRoomQuery(query);

  const filter: Record<string, unknown> = { isActive: true };
  if (parsed.city) filter.city = new RegExp(`^${parsed.city}$`, "i");
  if (parsed.maxBudget) {
    filter.rent = { $lte: parsed.maxBudget };
  }
  if (parsed.gender) filter.gender = parsed.gender;
  if (parsed.foodIncluded) filter.foodIncluded = true;
  if (parsed.furnished) filter.furnished = true;

  let listings = await Listing.find(filter).select("+ownerPhone +ownerWhatsApp +embedding").limit(80);

  if (parsed.landmark && listings.length > 0) {
    const landmark = await CityLandmark.findOne({
      $or: [
        { name: new RegExp(parsed.landmark, "i") },
        { searchAliases: new RegExp(parsed.landmark, "i") },
      ],
      ...(parsed.city ? { city: new RegExp(`^${parsed.city}$`, "i") } : {}),
    });
    if (landmark) {
      const near = await Listing.find({
        isActive: true,
        ...(parsed.city ? { city: new RegExp(`^${parsed.city}$`, "i") } : {}),
        location: {
          $near: {
            $geometry: { type: "Point", coordinates: landmark.location.coordinates },
            $maxDistance: 5000,
          },
        },
      })
        .select("+ownerPhone +ownerWhatsApp +embedding")
        .limit(40);
      const ids = new Set(listings.map((l) => l._id.toString()));
      for (const n of near) ids.add(n._id.toString());
      listings = await Listing.find({ _id: { $in: [...ids] } })
        .select("+ownerPhone +ownerWhatsApp +embedding")
        .limit(80);
    }
  }

  const vectorHits = await vectorSearchListings(
    query,
    listings.map((l) => l._id.toString()),
    50
  );
  const simMap = new Map(vectorHits.map((v) => [v.id, v.similarity]));

  let userProfile = null;
  const behaviorMap = new Map<string, number>();
  if (userId) {
    const { UserPreferenceProfile } = await import("../../models/UserPreferenceProfile.js");
    userProfile = await UserPreferenceProfile.findOne({ userId });
    if (userProfile?.viewedListingIds) {
      for (const id of userProfile.viewedListingIds) {
        behaviorMap.set(id.toString(), 0.7);
      }
    }
    if (userProfile && parsed.maxBudget) {
      userProfile.maxBudget = parsed.maxBudget;
    }
  }

  const insight = parsed.city
    ? await CityInsight.findOne({ city: new RegExp(`^${parsed.city}$`, "i") })
    : null;
  const citySafety = insight?.safetyScore ?? 7.5;

  const scored: RoomMatchResult[] = [];
  for (const listing of listings) {
    const semantic = simMap.get(listing._id.toString()) ?? 0.35;
    const behavior = behaviorMap.get(listing._id.toString()) ?? 0;
    const result = scoreListing(
      listing,
      parsed,
      semantic,
      citySafety,
      userProfile,
      behavior
    );
    const listingPublic = await formatListingPublic(listing, userId);
    scored.push({ ...result, listing: listingPublic });
  }

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return { parsed, matches: scored.slice(0, limit) };
}
