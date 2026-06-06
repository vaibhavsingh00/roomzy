import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { Listing } from "../models/Listing.js";
import { Payment } from "../models/Payment.js";
import { Booking } from "../models/Booking.js";
import { Report } from "../models/Report.js";
import { Advertisement } from "../models/Advertisement.js";

export async function dashboard(_req: AuthRequest, res: Response) {
  const [users, listings, payments, bookings, reports] = await Promise.all([
    User.countDocuments(),
    Listing.countDocuments({ isActive: true }),
    Payment.countDocuments({ status: "paid" }),
    Booking.countDocuments(),
    Report.countDocuments({ status: "open" }),
  ]);

  const revenue = await Payment.aggregate([
    { $match: { status: "paid" } },
    { $group: { _id: null, total: { $sum: "$amountPaise" } } },
  ]);

  res.json({
    success: true,
    stats: {
      users,
      listings,
      paidPayments: payments,
      bookings,
      openReports: reports,
      revenuePaise: revenue[0]?.total ?? 0,
    },
  });
}

export async function listUsers(req: AuthRequest, res: Response) {
  const users = await User.find()
    .select("name email role createdAt seekerSubscription ownerSubscription")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, users });
}

export async function listReports(_req: AuthRequest, res: Response) {
  const reports = await Report.find()
    .populate("reporterId", "name email")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, reports });
}

export async function updateReport(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ success: true, report });
  } catch (e) {
    next(e);
  }
}

export async function manageAds(req: AuthRequest, res: Response) {
  if (req.method === "GET") {
    const ads = await Advertisement.find().sort({ createdAt: -1 });
    return res.json({ success: true, ads });
  }
  const ad = await Advertisement.create(req.body);
  res.status(201).json({ success: true, ad });
}

export async function toggleListingFeatured(req: AuthRequest, res: Response) {
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    { isFeatured: req.body.isFeatured },
    { new: true }
  );
  res.json({ success: true, listing });
}
