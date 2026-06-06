import { env } from "../config/env.js";
import { Booking } from "../models/Booking.js";
import { Listing } from "../models/Listing.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/apiError.js";
import { createNotification } from "./notificationService.js";
import { incrementOwnerMetric } from "./analyticsService.js";
import type { BookingStatus } from "../constants/plans.js";

export async function createBooking(
  seekerId: string,
  data: {
    listingId: string;
    type: "visit" | "reserve" | "virtual_visit";
    fromCity?: string;
    videoCallLink?: string;
    relocating?: boolean;
    scheduledAt: string;
    notes?: string;
    advanceAmountPaise?: number;
  }
) {
  const listing = await Listing.findById(data.listingId);
  if (!listing || !listing.isActive) {
    throw new ApiError(404, "Listing not found");
  }

  const advance = data.advanceAmountPaise ?? 0;
  const commissionPaise = Math.round(
    (advance * env.BOOKING_COMMISSION_PERCENT) / 100
  );

  const booking = await Booking.create({
    seekerId,
    listingId: listing._id,
    ownerId: listing.ownerId,
    type: data.type,
    scheduledAt: new Date(data.scheduledAt),
    advanceAmountPaise: advance,
    commissionPaise,
    notes: data.notes,
    status: "pending",
    fromCity: data.fromCity,
    videoCallLink: data.videoCallLink,
    relocating: data.relocating ?? !!data.fromCity,
  });

  await incrementOwnerMetric(listing.ownerId, "bookingsReceived");
  await createNotification(
    listing.ownerId,
    "New booking request",
    `You have a new ${data.type} request.`,
    "booking",
    `/owner/bookings`
  );

  return booking;
}

export async function updateBookingStatus(
  ownerId: string,
  bookingId: string,
  status: BookingStatus,
  ownerResponseNote?: string
) {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.ownerId.toString() !== ownerId) {
    throw new ApiError(404, "Booking not found");
  }

  if (!["confirmed", "rejected", "cancelled", "completed"].includes(status)) {
    throw new ApiError(400, "Invalid status transition");
  }

  booking.status = status;
  if (ownerResponseNote) booking.ownerResponseNote = ownerResponseNote;
  await booking.save();

  await createNotification(
    booking.seekerId,
    `Booking ${status}`,
    `Your booking has been ${status}.`,
    "booking",
    `/bookings/${booking._id}`
  );

  return booking;
}

export async function listSeekerBookings(seekerId: string) {
  return Booking.find({ seekerId })
    .populate("listingId", "title city rent images")
    .sort({ createdAt: -1 });
}

export async function listOwnerBookings(ownerId: string, status?: BookingStatus) {
  const filter: Record<string, unknown> = { ownerId };
  if (status) filter.status = status;
  return Booking.find(filter)
    .populate("listingId", "title city rent")
    .populate("seekerId", "name email phone")
    .sort({ createdAt: -1 });
}
