import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  CLIENT_URL: z.string().url(),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("7d"),
  RAZORPAY_KEY_ID: z.string().min(1),
  RAZORPAY_KEY_SECRET: z.string().min(1),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1),
  RAZORPAY_PLAN_SEEKER_STARTER: z.string().optional(),
  RAZORPAY_PLAN_SEEKER_PRO: z.string().optional(),
  RAZORPAY_PLAN_SEEKER_PREMIUM_PLUS: z.string().optional(),
  RAZORPAY_PLAN_OWNER_SILVER: z.string().optional(),
  RAZORPAY_PLAN_OWNER_GOLD: z.string().optional(),
  RAZORPAY_PLAN_OWNER_PLATINUM: z.string().optional(),
  CONTACT_UNLOCK_FEE_PAISE: z.coerce.number().default(4900),
  BOOKING_COMMISSION_PERCENT: z.coerce.number().default(5),
  FREE_TRIAL_UNLOCKS: z.coerce.number().default(3),
  FREE_TRIAL_DAYS: z.coerce.number().default(90),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  EMBEDDING_PROVIDER: z.enum(["gemini", "openai", "local"]).default("local"),
  GEMINI_MODEL: z.string().default("gemini-2.0-flash"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
