import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import { matchRoomsFromQuery } from "../services/ai/roomMatchService.js";
import { RoommateProfile } from "../models/RoommateProfile.js";
import {
  compareRoommateProfiles,
  findRoommateMatches,
} from "../services/ai/roommateMatchService.js";
import {
  trackActivity,
  getPersonalizedRecommendations,
} from "../services/ai/recommendationService.js";
import { indexAllListings } from "../services/ai/embeddingsService.js";
import { env } from "../config/env.js";

const roommateProfileSchema = z.object({
  sleepSchedule: z.enum(["early_sleeper", "night_owl"]),
  smoking: z.boolean(),
  drinking: z.boolean(),
  cleanliness: z.enum(["low", "medium", "high"]),
  occupation: z.enum(["student", "professional", "freelancer"]),
  foodPreference: z.enum(["vegetarian", "non_vegetarian", "vegan"]),
  noisePreference: z.enum(["quiet", "moderate", "social"]),
  genderPreference: z.enum(["male", "female", "any"]).optional(),
  monthlyBudget: z.number().positive(),
  preferredCity: z.string().optional(),
  bio: z.string().max(500).optional(),
});

export async function matchRooms(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { query, limit } = z
      .object({ query: z.string().min(3), limit: z.number().min(1).max(20).optional() })
      .parse(req.body);

    if (req.userId) {
      await trackActivity(req.userId, "search", undefined, { query });
    }

    const result = await matchRoomsFromQuery(query, req.userId, limit ?? 10);
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

export async function recommendations(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 8;
    const result = await getPersonalizedRecommendations(req.userId!, limit);
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

export async function upsertRoommateProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const body = roommateProfileSchema.parse(req.body);
    const profile = await RoommateProfile.findOneAndUpdate(
      { userId: req.userId },
      { ...body, userId: req.userId, isActive: true },
      { upsert: true, new: true }
    );
    res.json({ success: true, profile });
  } catch (e) {
    next(e);
  }
}

export async function getRoommateProfile(req: AuthRequest, res: Response) {
  const profile = await RoommateProfile.findOne({ userId: req.userId });
  res.json({ success: true, profile });
}

export async function roommateMatches(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const matches = await findRoommateMatches(req.userId!, limit);
    res.json({ success: true, matches });
  } catch (e) {
    next(e);
  }
}

export async function roommateCompare(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const otherUserId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;

    const [mine, other] = await Promise.all([
      RoommateProfile.findOne({ userId: req.userId }),
      RoommateProfile.findOne({ userId: otherUserId }),
    ]);

    if (!mine || !other) {
      res.status(404).json({ success: false, message: "Profile not found" });
      return;
    }

    const { User } = await import("../models/User.js");
    const otherUser = await User.findById(otherUserId).select("name");
    const match = compareRoommateProfiles(mine, other, otherUser?.name ?? "User");
    res.json({ success: true, match });
  } catch (e) {
    next(e);
  }
}

export async function track(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        type: z.enum([
          "search",
          "view_listing",
          "save_listing",
          "contact_unlock",
          "booking",
        ]),
        listingId: z.string().optional(),
        metadata: z.record(z.unknown()).optional(),
      })
      .parse(req.body);

    await trackActivity(req.userId!, body.type, body.listingId, body.metadata);
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
}

export async function reindexEmbeddings(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await indexAllListings();
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

export async function generateDescription(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { imageUrls } = z.object({ imageUrls: z.array(z.string()) }).parse(req.body);
    
    if (!env.GEMINI_API_KEY) {
      // Fallback generator when Gemini API Key is not configured
      const mockDescriptions = [
        {
          title: "Luxury Modern Room with Premium Amenities",
          description: "Stunning premium room featuring large windows, modern lighting, and elegant wood finishes. Designed for comfort and convenience with a dedicated work desk and high-end fixtures.",
          amenities: ["WiFi", "AC", "Laundry", "Parking", "CCTV", "Housekeeping", "Power Backup"],
          seoFriendlyListing: "luxury pg in city center, single room rental with ac, premium flatmate accommodation near metro"
        },
        {
          title: "Cozy Private Room near Tech Parks",
          description: "Comfortable private room equipped with all modern conveniences. Fully furnished with high-speed internet, air conditioning, and laundry access. Ideal for working professionals.",
          amenities: ["WiFi", "AC", "Laundry", "CCTV", "Power Backup", "Housekeeping"],
          seoFriendlyListing: "single room near tech park, affordable pg with food and laundry, professional student hostel room"
        }
      ];
      const randomIndex = Math.floor(Math.random() * mockDescriptions.length);
      res.json({ success: true, ...mockDescriptions[randomIndex] });
      return;
    }

    // Call Gemini API 2.0 Flash
    const fetchUrl = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;
    
    const imageParts: any[] = [];
    const maxImagesToProcess = Math.min(imageUrls.length, 2);
    
    for (let i = 0; i < maxImagesToProcess; i++) {
      try {
        const imageRes = await fetch(imageUrls[i]);
        if (imageRes.ok) {
          const buffer = await imageRes.arrayBuffer();
          const base64 = Buffer.from(buffer).toString("base64");
          let mimeType = "image/jpeg";
          if (imageUrls[i].endsWith(".png")) mimeType = "image/png";
          else if (imageUrls[i].endsWith(".webp")) mimeType = "image/webp";
          
          imageParts.push({
            inlineData: {
              data: base64,
              mimeType
            }
          });
        }
      } catch (err) {
        console.error("Failed to download image for AI description:", imageUrls[i], err);
      }
    }

    const promptText = `Analyze these images of a room/property and generate a professional room rental listing.
Return ONLY a JSON object (do not wrap in markdown blocks) with the exact keys:
"title" (a compelling premium listing title under 60 chars)
"description" (a detailed description under 300 words highlighting key visual features, furnishings, layout, and comfort)
"amenities" (an array of amenities identified from the list: ["WiFi", "AC", "Cooler", "Laundry", "Food", "Parking", "CCTV", "Power Backup", "Housekeeping", "Attached Bathroom"])
"seoFriendlyListing" (a comma-separated string of search terms/keywords)

JSON structure:
{
  "title": "Compelling Title",
  "description": "Visual description...",
  "amenities": ["WiFi", "AC"],
  "seoFriendlyListing": "keyword1, keyword2"
}`;

    const geminiPayload = {
      contents: [
        {
          parts: [
            { text: promptText },
            ...imageParts
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    const apiRes = await fetch(fetchUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(geminiPayload)
    });

    if (!apiRes.ok) {
      throw new Error(`Gemini API failed with status ${apiRes.status}`);
    }

    const resultData = await apiRes.json() as any;
    const textResponse = resultData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) {
      throw new Error("No response text from Gemini");
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(textResponse);
    } catch (parseErr) {
      const match = textResponse.match(/\{[\s\S]*\}/);
      if (match) {
        parsedResult = JSON.parse(match[0]);
      } else {
        throw parseErr;
      }
    }

    res.json({
      success: true,
      title: parsedResult.title || "Premium Roomzy Listing",
      description: parsedResult.description || "Beautiful room for rent.",
      amenities: parsedResult.amenities || ["WiFi", "AC"],
      seoFriendlyListing: parsedResult.seoFriendlyListing || "room for rent"
    });

  } catch (e) {
    next(e);
  }
}
