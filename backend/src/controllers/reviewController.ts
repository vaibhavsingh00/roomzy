import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import * as reviewService from "../services/reviewService.js";
import { Review } from "../models/Review.js";
import { Listing } from "../models/Listing.js";
import { ApiError } from "../utils/apiError.js";

const ratingSchema = z.number().min(1).max(5);

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        bookingId: z.string(),
        ratings: z.object({
          cleanliness: ratingSchema,
          foodQuality: ratingSchema,
          safety: ratingSchema,
          ownerBehaviour: ratingSchema,
          internetQuality: ratingSchema,
        }),
        comment: z.string().max(2000).optional(),
      })
      .parse(req.body);

    const review = await reviewService.createReview(
      req.userId!,
      body.bookingId,
      body.ratings,
      body.comment
    );
    res.status(201).json({ success: true, review });
  } catch (e) {
    next(e);
  }
}

export async function byListing(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const listingId = Array.isArray(req.params.listingId)
      ? req.params.listingId[0]
      : req.params.listingId;
    const reviews = await reviewService.getListingReviews(listingId);
    res.json({ success: true, reviews });
  } catch (e) {
    next(e);
  }
}

export async function getOwnerReviews(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const listings = await Listing.find({ ownerId: req.userId }).select("_id");
    const listingIds = listings.map((l) => l._id);
    
    const reviews = await Review.find({ listingId: { $in: listingIds } })
      .populate("userId", "name avatar email")
      .populate("listingId", "title city address")
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (e) {
    next(e);
  }
}

export async function replyToReview(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { comment } = z.object({ comment: z.string().max(2000) }).parse(req.body);
    const review = await Review.findById(req.params.id);
    if (!review) throw new ApiError(404, "Review not found");
    
    const listing = await Listing.findById(review.listingId);
    if (!listing || listing.ownerId.toString() !== req.userId) {
      throw new ApiError(403, "You can only reply to reviews on your own listings");
    }

    review.ownerReply = comment;
    await review.save();

    res.json({ success: true, review });
  } catch (e) {
    next(e);
  }
}

export async function reportReview(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { reason } = z.object({ reason: z.string().max(500) }).parse(req.body);
    const review = await Review.findById(req.params.id);
    if (!review) throw new ApiError(404, "Review not found");

    const listing = await Listing.findById(review.listingId);
    if (!listing || listing.ownerId.toString() !== req.userId) {
      throw new ApiError(403, "You can only report reviews on your own listings");
    }

    review.isReported = true;
    review.reportReason = reason;
    await review.save();

    res.json({ success: true, review });
  } catch (e) {
    next(e);
  }
}
