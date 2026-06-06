import { Review, IReviewRatings } from "../models/Review.js";
import { Booking } from "../models/Booking.js";
import { Listing } from "../models/Listing.js";
import { ApiError } from "../utils/apiError.js";

function averageRatings(r: IReviewRatings): number {
  const vals = [
    r.cleanliness,
    r.foodQuality,
    r.safety,
    r.ownerBehaviour,
    r.internetQuality,
  ];
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

export async function createReview(
  userId: string,
  bookingId: string,
  ratings: IReviewRatings,
  comment?: string
) {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.seekerId.toString() !== userId) {
    throw new ApiError(404, "Booking not found");
  }
  if (booking.status !== "completed") {
    throw new ApiError(400, "Reviews allowed only after completed bookings");
  }

  const existing = await Review.findOne({ bookingId });
  if (existing) throw new ApiError(409, "Review already submitted");

  const avg = averageRatings(ratings);
  const review = await Review.create({
    userId,
    listingId: booking.listingId,
    bookingId,
    ratings,
    averageScore: avg,
    comment,
  });

  const reviews = await Review.find({ listingId: booking.listingId });
  const listingAvg =
    reviews.reduce((s, r) => s + r.averageScore, 0) / reviews.length;

  await Listing.findByIdAndUpdate(booking.listingId, {
    averageRating: Math.round(listingAvg * 10) / 10,
    reviewCount: reviews.length,
  });

  return review;
}

export async function getListingReviews(listingId: string) {
  return Review.find({ listingId })
    .populate("userId", "name avatar")
    .sort({ createdAt: -1 });
}
