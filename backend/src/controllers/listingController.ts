import { Response, NextFunction } from "express";
import { z } from "zod";
import { Listing } from "../models/Listing.js";
import { User } from "../models/User.js";
import { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/apiError.js";
import { maskPhone, maskWhatsApp } from "../utils/maskContact.js";
import { ContactUnlock } from "../models/ContactUnlock.js";
import { getOwnerListingLimit, getOwnerPlan } from "../services/subscriptionService.js";
import { OWNER_PLANS } from "../constants/plans.js";
import { incrementOwnerMetric } from "../services/analyticsService.js";

const listingSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  rent: z.number().positive(),
  deposit: z.number().nonnegative().optional(),
  roomType: z.enum(["single", "double", "triple", "shared"]),
  gender: z.enum(["male", "female", "unisex"]),
  amenities: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  pincode: z.string(),
  lat: z.number(),
  lng: z.number(),
  ownerPhone: z.string(),
  ownerWhatsApp: z.string(),
  locality: z.string().optional(),
  nearLandmark: z.string().optional(),
  foodIncluded: z.boolean().optional(),
  furnished: z.boolean().optional(),
  ownerVerified: z.boolean().optional(),
  virtualTourVideo: z.string().optional().or(z.literal("")),
  virtualTour360Url: z.string().optional().or(z.literal("")),
  remoteBookingEnabled: z.boolean().optional(),
  metroDistanceKm: z.number().optional(),
  officeDistanceKm: z.number().optional(),
  collegeDistanceKm: z.number().optional(),
  nearestMetro: z.string().optional(),
  nearestCollege: z.string().optional(),
  nearestOffice: z.string().optional(),
  totalRooms: z.number().optional(),
  occupiedRooms: z.number().optional(),
  availableBeds: z.number().optional(),
  isActive: z.boolean().optional(),
});

export async function createListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = listingSchema.parse(req.body);
    const user = await User.findById(req.userId);
    if (!user || user.role !== "owner") {
      throw new ApiError(403, "Only owners can create listings");
    }

    const planId = getOwnerPlan(user);
    const limit = getOwnerListingLimit(user);
    if (limit != null) {
      const count = await Listing.countDocuments({ ownerId: user._id, isActive: true });
      if (count >= limit) {
        throw new ApiError(
          403,
          `Listing limit reached (${limit}). Upgrade your ${OWNER_PLANS[planId].name} plan.`
        );
      }
    }

    const { lat, lng, ...listingFields } = body;
    const listing = await Listing.create({
      ...listingFields,
      ownerId: user._id,
      location: { type: "Point", coordinates: [lng, lat] },
      isFeatured: OWNER_PLANS[planId].featuredListings && planId !== "free",
    });

    res.status(201).json({ success: true, listing: publicListing(listing, false) });
  } catch (e) {
    next(e);
  }
}

export async function searchListings(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { city, minRent, maxRent, gender, roomType, lat, lng, radiusKm, page = "1", category, proximity, lifestyle } =
      req.query;

    const filter: Record<string, any> = { isActive: true };
    if (city) filter.city = new RegExp(String(city), "i");
    if (gender) filter.gender = gender;
    if (roomType) filter.roomType = roomType;

    // Support category mapping
    if (category) {
      if (category === "pg") {
        filter.roomType = { $in: ["single", "double", "shared"] };
      } else if (category === "room") {
        filter.roomType = "single";
      } else if (category === "flat") {
        filter.roomType = "triple";
      }
    }

    // Support proximity mapping
    if (proximity) {
      if (proximity === "metro") {
        filter.metroDistanceKm = { $lte: 1.5 };
      } else if (proximity === "colleges" || proximity === "universities") {
        filter.collegeDistanceKm = { $lte: 1.5 };
      } else if (proximity === "it_parks" || proximity === "offices") {
        filter.officeDistanceKm = { $lte: 1.5 };
      }
    }

    // Support lifestyle mapping
    if (lifestyle) {
      if (lifestyle === "student") {
        filter.studentFriendly = true;
      } else if (lifestyle === "professional") {
        filter.officeDistanceKm = { $lte: 2.0 };
      }
    }

    if (minRent || maxRent) {
      filter.rent = {};
      if (minRent) (filter.rent as Record<string, number>).$gte = Number(minRent);
      if (maxRent) (filter.rent as Record<string, number>).$lte = Number(maxRent);
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limit = 20;
    const skip = (pageNum - 1) * limit;

    let query = Listing.find(filter)
      .select("+ownerPhone +ownerWhatsApp")
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    if (lat && lng && radiusKm) {
      query = Listing.find({
        ...filter,
        location: {
          $near: {
            $geometry: { type: "Point", coordinates: [Number(lng), Number(lat)] },
            $maxDistance: Number(radiusKm) * 1000,
          },
        },
      })
        .select("+ownerPhone +ownerWhatsApp")
        .sort({ isFeatured: -1 })
        .skip(skip)
        .limit(limit);
    }

    const listings = await query;
    const userId = req.userId;

    const result = await Promise.all(
      listings.map(async (l) => {
        if (userId) await incrementOwnerMetric(l.ownerId, "listingViews");
        const unlocked = userId
          ? await ContactUnlock.exists({ userId, listingId: l._id })
          : false;
        return publicListing(l, !!unlocked);
      })
    );

    const total = await Listing.countDocuments(filter);
    res.json({ success: true, listings: result, page: pageNum, total, pages: Math.ceil(total / limit) });
  } catch (e) {
    next(e);
  }
}

export async function getListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const listing = await Listing.findById(req.params.id).select("+ownerPhone +ownerWhatsApp");
    if (!listing || !listing.isActive) throw new ApiError(404, "Listing not found");

    if (req.userId) await incrementOwnerMetric(listing.ownerId, "listingViews");

    const unlocked = req.userId
      ? await ContactUnlock.exists({ userId: req.userId, listingId: listing._id })
      : false;

    res.json({ success: true, listing: publicListing(listing, !!unlocked) });
  } catch (e) {
    next(e);
  }
}

export async function myListings(req: AuthRequest, res: Response) {
  const listings = await Listing.find({ ownerId: req.userId }).select("+ownerPhone +ownerWhatsApp");
  res.json({
    success: true,
    listings: listings.map((l) => ({
      ...publicListing(l, true),
      ownerPhone: l.ownerPhone,
      ownerWhatsApp: l.ownerWhatsApp,
    })),
  });
}

export async function toggleSaveListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new ApiError(404, "User not found");
    const id = req.params.id;
    const idx = user.savedListings.findIndex((s) => s.toString() === id);
    if (idx >= 0) user.savedListings.splice(idx, 1);
    else user.savedListings.push(id as never);
    await user.save();
    res.json({ success: true, saved: idx < 0, savedListings: user.savedListings });
  } catch (e) {
    next(e);
  }
}

export async function updateListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const listingId = req.params.id;
    const body = listingSchema.parse(req.body);
    const listing = await Listing.findById(listingId);
    if (!listing) throw new ApiError(404, "Listing not found");
    if (listing.ownerId.toString() !== req.userId) {
      throw new ApiError(403, "You can only update your own listings");
    }

    const { lat, lng, ...listingFields } = body;
    
    // Update fields
    Object.assign(listing, listingFields);
    listing.location = { type: "Point", coordinates: [lng, lat] };
    if (body.isActive !== undefined) {
      listing.isActive = body.isActive;
    }

    await listing.save();
    res.json({ success: true, listing: publicListing(listing, true) });
  } catch (e) {
    next(e);
  }
}

export async function deleteListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId);
    if (!listing) throw new ApiError(404, "Listing not found");
    if (listing.ownerId.toString() !== req.userId) {
      throw new ApiError(403, "You can only delete your own listings");
    }

    await Listing.findByIdAndDelete(listingId);
    res.json({ success: true, message: "Listing deleted successfully" });
  } catch (e) {
    next(e);
  }
}

function publicListing(
  listing: InstanceType<typeof Listing>,
  unlocked: boolean
) {
  const base = {
    id: listing._id.toString(),
    ownerId: listing.ownerId.toString(),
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
    pincode: listing.pincode,
    location: listing.location,
    isFeatured: listing.isFeatured,
    averageRating: listing.averageRating,
    reviewCount: listing.reviewCount,
    locality: listing.locality,
    nearLandmark: listing.nearLandmark,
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
    totalRooms: listing.totalRooms,
    occupiedRooms: listing.occupiedRooms,
    availableBeds: listing.availableBeds,
    isActive: listing.isActive,
    createdAt: listing.createdAt,
  };

  if (unlocked) {
    return {
      ...base,
      contactUnlocked: true,
      ownerPhone: listing.ownerPhone,
      ownerWhatsApp: listing.ownerWhatsApp,
    };
  }

  return {
    ...base,
    contactUnlocked: false,
    maskedPhone: maskPhone(listing.ownerPhone ?? ""),
    maskedWhatsApp: maskWhatsApp(listing.ownerWhatsApp ?? ""),
  };
}
