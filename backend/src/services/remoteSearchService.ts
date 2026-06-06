import { Listing } from "../models/Listing.js";
import { CityInsight } from "../models/CityInsight.js";
import { CityLandmark } from "../models/CityLandmark.js";
import { maskPhone, maskWhatsApp } from "../utils/maskContact.js";
import { ContactUnlock } from "../models/ContactUnlock.js";

export interface RemoteSearchFilters {
  city?: string;
  locality?: string;
  minRent?: number;
  maxRent?: number;
  gender?: string;
  roomType?: string;
  foodIncluded?: boolean;
  furnished?: boolean;
  verifiedOwners?: boolean;
  virtualTourOnly?: boolean;
  remoteBookingOnly?: boolean;
  maxMetroDistanceKm?: number;
  maxOfficeDistanceKm?: number;
  maxCollegeDistanceKm?: number;
  nearLandmark?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  limit?: number;
}

const CITY_ALIASES: Record<string, string> = {
  bengaluru: "Bangalore",
  bangalore: "Bangalore",
  bengalore: "Bangalore",
  delhi: "Delhi",
  "new delhi": "Delhi",
  gurgaon: "Delhi",
  gurugram: "Delhi",
  ncr: "Noida",
};

export function parseSmartQuery(query: string): Partial<RemoteSearchFilters> & { parsedCity?: string } {
  const q = query.toLowerCase().trim();
  const result: Partial<RemoteSearchFilters> & { parsedCity?: string } = {};

  const rentUnder = q.match(/under\s*₹?\s*(\d+)/i) || q.match(/below\s*₹?\s*(\d+)/i);
  if (rentUnder) result.maxRent = Number(rentUnder[1]);

  const rentRange = q.match(/₹?\s*(\d+)\s*-\s*₹?\s*(\d+)/);
  if (rentRange) {
    result.minRent = Number(rentRange[1]);
    result.maxRent = Number(rentRange[2]);
  }

  const knownCities = [
    "noida",
    "bangalore",
    "bengaluru",
    "pune",
    "mumbai",
    "delhi",
    "hyderabad",
    "jaipur",
    "lucknow",
    "kanpur",
    "gurgaon",
    "gurugram",
  ];
  for (const c of knownCities) {
    if (q.includes(c)) {
      result.parsedCity = CITY_ALIASES[c] ?? c.charAt(0).toUpperCase() + c.slice(1);
      result.city = result.parsedCity;
      break;
    }
  }

  const nearMatch = q.match(/near\s+(.+?)(?:\s+under|\s+in\s|$)/i);
  if (nearMatch) {
    result.nearLandmark = nearMatch[1].trim();
  }

  if (q.includes("metro")) result.maxMetroDistanceKm = 2;
  if (q.includes("food")) result.foodIncluded = true;
  if (q.includes("furnished")) result.furnished = true;
  if (q.includes("virtual") || q.includes("360")) result.virtualTourOnly = true;

  return result;
}

export async function searchRemoteListings(
  filters: RemoteSearchFilters,
  userId?: string
) {
  const page = filters.page ?? 1;
  const limit = Math.min(filters.limit ?? 20, 50);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isActive: true };

  if (filters.city) {
    filter.city = new RegExp(`^${filters.city}$`, "i");
  }
  if (filters.locality) {
    filter.locality = new RegExp(filters.locality, "i");
  }
  if (filters.gender) filter.gender = filters.gender;
  if (filters.roomType) filter.roomType = filters.roomType;
  if (filters.foodIncluded) filter.foodIncluded = true;
  if (filters.furnished) filter.furnished = true;
  if (filters.verifiedOwners) filter.ownerVerified = true;
  if (filters.remoteBookingOnly) filter.remoteBookingEnabled = true;
  if (filters.virtualTourOnly) {
    filter.$or = [
      { virtualTourVideo: { $exists: true, $ne: "" } },
      { virtualTour360Url: { $exists: true, $ne: "" } },
    ];
  }
  if (filters.maxMetroDistanceKm != null) {
    filter.metroDistanceKm = { $lte: filters.maxMetroDistanceKm };
  }
  if (filters.maxOfficeDistanceKm != null) {
    filter.officeDistanceKm = { $lte: filters.maxOfficeDistanceKm };
  }
  if (filters.maxCollegeDistanceKm != null) {
    filter.collegeDistanceKm = { $lte: filters.maxCollegeDistanceKm };
  }
  if (filters.minRent != null || filters.maxRent != null) {
    filter.rent = {};
    if (filters.minRent != null) (filter.rent as Record<string, number>).$gte = filters.minRent;
    if (filters.maxRent != null) (filter.rent as Record<string, number>).$lte = filters.maxRent;
  }

  let nearCoords: [number, number] | null = null;

  if (filters.nearLandmark) {
    const landmark = await CityLandmark.findOne({
      $or: [
        { name: new RegExp(filters.nearLandmark, "i") },
        { searchAliases: new RegExp(filters.nearLandmark, "i") },
        { locality: new RegExp(filters.nearLandmark, "i") },
      ],
      ...(filters.city ? { city: new RegExp(`^${filters.city}$`, "i") } : {}),
    });
    if (landmark) {
      nearCoords = landmark.location.coordinates as [number, number];
      if (!filters.city) filter.city = new RegExp(`^${landmark.city}$`, "i");
    } else {
      filter.$or = [
        { nearLandmark: new RegExp(filters.nearLandmark, "i") },
        { locality: new RegExp(filters.nearLandmark, "i") },
        { address: new RegExp(filters.nearLandmark, "i") },
      ];
    }
  }

  const lng = nearCoords?.[0] ?? filters.lng;
  const lat = nearCoords?.[1] ?? filters.lat;
  const radiusKm = filters.radiusKm ?? (nearCoords ? 5 : undefined);

  let listings;
  if (lng != null && lat != null && radiusKm) {
    listings = await Listing.find({
      ...filter,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [lng, lat] },
          $maxDistance: radiusKm * 1000,
        },
      },
    })
      .select("+ownerPhone +ownerWhatsApp")
      .skip(skip)
      .limit(limit);
  } else {
    listings = await Listing.find(filter)
      .select("+ownerPhone +ownerWhatsApp")
      .sort({ isFeatured: -1, ownerVerified: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  const total = await Listing.countDocuments(filter);

  const mapped = await Promise.all(
    listings.map(async (l) => {
      const unlocked = userId
        ? await ContactUnlock.exists({ userId, listingId: l._id })
        : false;
      return formatRemoteListing(l, !!unlocked);
    })
  );

  return { listings: mapped, page, total, pages: Math.ceil(total / limit) };
}

function formatRemoteListing(
  listing: InstanceType<typeof Listing>,
  unlocked: boolean
) {
  const base = {
    id: listing._id.toString(),
    title: listing.title,
    description: listing.description,
    rent: listing.rent,
    deposit: listing.deposit,
    roomType: listing.roomType,
    gender: listing.gender,
    amenities: listing.amenities,
    images: listing.images,
    address: listing.address,
    city: listing.city,
    state: listing.state,
    locality: listing.locality,
    pincode: listing.pincode,
    location: listing.location,
    isFeatured: listing.isFeatured,
    averageRating: listing.averageRating,
    reviewCount: listing.reviewCount,
    foodIncluded: listing.foodIncluded,
    furnished: listing.furnished,
    ownerVerified: listing.ownerVerified,
    virtualTourVideo: listing.virtualTourVideo,
    virtualTour360Url: listing.virtualTour360Url,
    hasVirtualTour: !!(listing.virtualTourVideo || listing.virtualTour360Url),
    remoteBookingEnabled: listing.remoteBookingEnabled,
    metroDistanceKm: listing.metroDistanceKm,
    officeDistanceKm: listing.officeDistanceKm,
    collegeDistanceKm: listing.collegeDistanceKm,
    nearestMetro: listing.nearestMetro,
    nearestCollege: listing.nearestCollege,
    nearestOffice: listing.nearestOffice,
    nearLandmark: listing.nearLandmark,
    contactUnlocked: unlocked,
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

export async function getMapExplorerData(city: string) {
  const cityRegex = new RegExp(`^${city}$`, "i");
  const [listings, landmarks, insight] = await Promise.all([
    Listing.find({ city: cityRegex, isActive: true }).select(
      "title rent location locality images city"
    ),
    CityLandmark.find({ city: cityRegex }),
    CityInsight.findOne({ city: cityRegex }),
  ]);

  return {
    city,
    insight,
    landmarks: landmarks.map((l) => ({
      id: l._id,
      name: l.name,
      type: l.type,
      locality: l.locality,
      coordinates: l.location.coordinates,
    })),
    listings: listings.map((l) => ({
      id: l._id,
      title: l.title,
      rent: l.rent,
      locality: l.locality,
      coordinates: l.location.coordinates,
      image: l.images?.[0],
    })),
    density: listings.length,
  };
}

export async function compareCities(cities: string[]) {
  const insights = await CityInsight.find({
    city: { $in: cities.map((c) => new RegExp(`^${c}$`, "i")) },
  });

  const comparison = await Promise.all(
    insights.map(async (insight) => {
      const count = await Listing.countDocuments({
        city: new RegExp(`^${insight.city}$`, "i"),
        isActive: true,
      });
      const avgRentAgg = await Listing.aggregate([
        { $match: { city: new RegExp(`^${insight.city}$`, "i"), isActive: true } },
        { $group: { _id: null, avg: { $avg: "$rent" } } },
      ]);
      return {
        city: insight.city,
        state: insight.state,
        avgPgRent: insight.avgPgRent,
        avgRoomRent: insight.avgRoomRent,
        liveAvgRent: Math.round(avgRentAgg[0]?.avg ?? insight.avgPgRent),
        listingCount: count,
        safetyScore: insight.safetyScore,
        connectivityScore: insight.connectivityScore,
        costOfLivingIndex: insight.costOfLivingIndex,
        studentAreas: insight.studentAreas,
        professionalAreas: insight.professionalAreas,
      };
    })
  );

  return comparison;
}

export async function listCitiesWithInsights() {
  return CityInsight.find().sort({ city: 1 }).select("-__v");
}

export async function getCityInsight(city: string) {
  return CityInsight.findOne({ city: new RegExp(`^${city}$`, "i") });
}
