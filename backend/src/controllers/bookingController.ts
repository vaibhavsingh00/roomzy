import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import * as bookingService from "../services/bookingService.js";
import * as paymentService from "../services/paymentService.js";
import { BOOKING_STATUSES } from "../constants/plans.js";

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        listingId: z.string(),
        type: z.enum(["visit", "reserve", "virtual_visit"]),
        scheduledAt: z.string(),
        notes: z.string().optional(),
        advanceAmountPaise: z.number().nonnegative().optional(),
        fromCity: z.string().optional(),
        videoCallLink: z.string().url().optional(),
        relocating: z.boolean().optional(),
      })
      .parse(req.body);

    const booking = await bookingService.createBooking(req.userId!, body);

    if (body.advanceAmountPaise && body.advanceAmountPaise > 0) {
      const { order, payment } = await paymentService.createBookingOrder(
        req.userId!,
        booking._id.toString(),
        body.advanceAmountPaise
      );
      return res.status(201).json({ success: true, booking, order, paymentId: payment._id });
    }

    res.status(201).json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}

export async function mine(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const bookings = await bookingService.listSeekerBookings(req.userId!);
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}

export async function ownerList(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as (typeof BOOKING_STATUSES)[number] | undefined;
    const bookings = await bookingService.listOwnerBookings(req.userId!, status);
    res.json({ success: true, bookings });
  } catch (e) {
    next(e);
  }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        status: z.enum(["confirmed", "rejected", "cancelled", "completed"]),
        ownerResponseNote: z.string().optional(),
      })
      .parse(req.body);

    const booking = await bookingService.updateBookingStatus(
      req.userId!,
      Array.isArray(req.params.id) ? req.params.id[0] : req.params.id,
      body.status,
      body.ownerResponseNote
    );
    res.json({ success: true, booking });
  } catch (e) {
    next(e);
  }
}
