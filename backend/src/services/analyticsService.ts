import { Types } from "mongoose";
import { OwnerAnalytics } from "../models/OwnerAnalytics.js";

function startOfDay(d = new Date()): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function incrementOwnerMetric(
  ownerId: Types.ObjectId | string,
  field: "listingViews" | "contactUnlockRequests" | "bookingsReceived",
  amount = 1
) {
  const date = startOfDay();
  await OwnerAnalytics.findOneAndUpdate(
    { ownerId, date },
    { $inc: { [field]: amount } },
    { upsert: true, new: true }
  );
}

export async function getOwnerAnalyticsSummary(
  ownerId: Types.ObjectId | string,
  days = 30
) {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const rows = await OwnerAnalytics.find({
    ownerId,
    date: { $gte: startOfDay(since) },
  }).sort({ date: 1 });

  const totals = rows.reduce(
    (acc, r) => ({
      listingViews: acc.listingViews + r.listingViews,
      contactUnlockRequests: acc.contactUnlockRequests + r.contactUnlockRequests,
      bookingsReceived: acc.bookingsReceived + r.bookingsReceived,
      revenuePaise: acc.revenuePaise + r.revenuePaise,
    }),
    { listingViews: 0, contactUnlockRequests: 0, bookingsReceived: 0, revenuePaise: 0 }
  );

  return { totals, daily: rows };
}
