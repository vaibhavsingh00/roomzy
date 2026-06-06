import { Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User, IUser } from "../models/User.js";
import { env } from "../config/env.js";
import { AuthRequest, signToken } from "../middleware/auth.js";
import { ApiError } from "../utils/apiError.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["seeker", "owner"]).default("seeker"),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body);
    const exists = await User.findOne({ email: body.email });
    if (exists) throw new ApiError(409, "Email already registered");

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + env.FREE_TRIAL_DAYS);

    const hashed = await bcrypt.hash(body.password, 12);
    const user = await User.create({
      name: body.name,
      email: body.email,
      password: hashed,
      role: body.role,
      phone: body.phone,
      freeTrial: {
        totalGranted: env.FREE_TRIAL_UNLOCKS,
        used: 0,
        remaining: env.FREE_TRIAL_UNLOCKS,
        expiryDate,
      },
      ownerSubscription: body.role === "owner" ? { planId: "free", status: "none" } : undefined,
    });

    const token = signToken(user._id.toString(), user.role);
    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await User.findOne({ email: body.email }).select("+password");
    if (!user) throw new ApiError(401, "Invalid credentials");

    const match = await bcrypt.compare(body.password, user.password);
    if (!match) throw new ApiError(401, "Invalid credentials");

    const token = signToken(user._id.toString(), user.role);
    res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (e) {
    next(e);
  }
}

export async function me(req: AuthRequest, res: Response) {
  res.json({ success: true, user: sanitizeUser(req.user!) });
}

function sanitizeUser(user: IUser) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    isVerified: user.isVerified,
    featuredBadge: user.featuredBadge,
    freeTrial: user.freeTrial,
    seekerSubscription: user.seekerSubscription,
    ownerSubscription: user.ownerSubscription,
    savedListings: user.savedListings,
  };
}

export async function seedAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) return;
  const exists = await User.findOne({ email: env.ADMIN_EMAIL });
  if (exists) return;

  const expiryDate = new Date();
  expiryDate.setFullYear(expiryDate.getFullYear() + 10);

  await User.create({
    name: "Admin",
    email: env.ADMIN_EMAIL,
    password: await bcrypt.hash(env.ADMIN_PASSWORD, 12),
    role: "admin",
    freeTrial: {
      totalGranted: 0,
      used: 0,
      remaining: 0,
      expiryDate,
    },
  });
  console.log("Admin user seeded");
}
