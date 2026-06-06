import { Types } from "mongoose";
import { Notification } from "../models/Notification.js";

export async function createNotification(
  userId: Types.ObjectId | string,
  title: string,
  body: string,
  type: string,
  link?: string
) {
  return Notification.create({ userId, title, body, type, link });
}
