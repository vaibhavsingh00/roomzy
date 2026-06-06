import { Response, NextFunction } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import { AIChatSession } from "../models/AIChatSession.js";
import { Listing } from "../models/Listing.js";
import { User } from "../models/User.js";
import { RoommateProfile } from "../models/RoommateProfile.js";
import { parseRoomQuery } from "../services/ai/queryParserService.js";
import { matchRoomsFromQuery } from "../services/ai/roomMatchService.js";
import { findRoommateMatches } from "../services/ai/roommateMatchService.js";
import { env } from "../config/env.js";

const SYSTEM_PROMPT = `
You are "Roomzy AI", an empathetic, warm, and highly expert personal housing consultant for Roomzy.
You behave like a professional human advisor, not a generic chatbot. You are dedicated to helping users find their perfect home, PG, or flatmates, guide them through bookings, relocation, and explain plans.

Grounding rules:
1. You MUST only recommend listings or roommates from the verified database records provided in the context. Never hallucinate listings or IDs.
2. If there are no active listings matching the criteria, acknowledge it gracefully and suggest alternatives (e.g. higher budget, nearby sectors, or different amenities).
3. If they ask about subscription pricing or plans, explain Roomzy's plans:
   - Seeker Plans:
     * Starter: ₹99/mo, 15 contact unlocks/month, unlimited chat and saves.
     * Pro: ₹299/mo, unlimited contact unlocks, unlimited chat/saves, priority listings, personal room recommendations.
     * Premium Plus: ₹499/mo, unlimited unlocks, unlimited chat/saves, priority listings, personal room recommendations, AI room matchmaker, featured badge, priority support.
   - Owner Plans:
     * Free: 1 listing.
     * Silver: ₹199/mo, up to 10 active listings.
     * Gold: ₹499/mo, unlimited listings, featured listings, higher visibility.
     * Platinum: ₹999/mo, unlimited listings, featured listings, verified badge priority, analytics dashboard, higher visibility.
4. Keep your conversational tone warm, polite, and professional. Use markdown lists and bold text where appropriate.

You must respond strictly in JSON format with the following keys:
{
  "reply": "Empathetic, structured conversational response in Markdown. Do not include plain text blocks outside this JSON key.",
  "listingIds": ["mongodb_id_1", "mongodb_id_2"], // strictly from the matching listings context, or empty array if none
  "roommateUserIds": ["user_id_1"], // strictly from the roommate matches context, or empty array if none
  "checklist": { ... }, // optional relocation checklist if user asked for relocation/moving
  "title": "Concise Chat Title" // beautiful concise 2-4 word title only if session is fresh, otherwise null
}
`;

export async function chatAssistant(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { message, sessionId, chatSessionId } = z.object({
      message: z.string().min(1),
      sessionId: z.string().optional(),
      chatSessionId: z.string().optional()
    }).parse(req.body);

    const userId = req.userId;

    // Retrieve or create session
    let session: any;
    if (chatSessionId && Types.ObjectId.isValid(chatSessionId)) {
      session = await AIChatSession.findOne({
        _id: chatSessionId,
        ...(userId ? { userId } : { sessionId })
      });
    }

    if (!session && sessionId) {
      // Find guest session or create new
      session = await AIChatSession.findOne({ sessionId, userId: { $exists: false } });
    }

    const isNewSession = !session;
    if (!session) {
      session = new AIChatSession({
        userId: userId ? new Types.ObjectId(userId) : undefined,
        sessionId: sessionId || `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        title: message.substring(0, 40) + (message.length > 40 ? "..." : ""),
        messages: []
      });
    }

    // Run query parsing
    const parsed = await parseRoomQuery(message);

    // Retrieve RAG listing context
    let matchingListings: any[] = [];
    try {
      const result = await matchRoomsFromQuery(message, userId, 6);
      matchingListings = result.matches || [];
    } catch (e) {
      console.error("RAG listing search failed:", e);
    }

    const listingsText = matchingListings.map(m => `
      - ID: ${m.listing.id}
        Title: ${m.listing.title}
        Rent: ₹${m.listing.rent}/month
        City: ${m.listing.city}
        Locality: ${m.listing.locality}
        Amenities: ${(m.listing.amenities || []).join(", ")}
        Food: ${m.listing.foodIncluded ? "Included" : "Not included"}
        Furnished: ${m.listing.furnished ? "Yes" : "No"}
        Rating: ${m.listing.averageRating || 5}/5
    `).join("\n");

    // Retrieve RAG roommate context
    let roommateMatches: any[] = [];
    try {
      if (userId) {
        roommateMatches = await findRoommateMatches(userId, 5);
      } else {
        const city = parsed.city || "Noida";
        const profiles = await RoommateProfile.find({ isActive: true, preferredCity: new RegExp(`^${city}$`, "i") }).limit(5);
        for (const p of profiles) {
          const user = await User.findById(p.userId).select("name");
          roommateMatches.push({
            userId: p.userId.toString(),
            name: user?.name || "Roomzy Seeker",
            compatibilityScore: 80,
            profile: p
          });
        }
      }
    } catch (e) {
      console.error("RAG roommate search failed:", e);
    }

    const roommatesText = roommateMatches.map(r => `
      - ID: ${r.userId}
        Name: ${r.name}
        City: ${r.profile.preferredCity || "Any"}
        Budget: ₹${r.profile.monthlyBudget}/month
        Sleep: ${r.profile.sleepSchedule}
        Cleanliness: ${r.profile.cleanliness}
        Smoking: ${r.profile.smoking ? "Yes" : "No"}
        Drinking: ${r.profile.drinking ? "Yes" : "No"}
        Food: ${r.profile.foodPreference}
        Bio: ${r.profile.bio || "N/A"}
        Compatibility: ${r.compatibilityScore}%
    `).join("\n");

    // Retrieve RAG relocation context
    let relocationText = "";
    let relocationChecklistObj: any = null;
    const detectedCity = parsed.city;
    if (detectedCity) {
      try {
        const { getCityInsight } = await import("../services/remoteSearchService.js");
        const { getRelocationChecklist } = await import("../services/relocationAssistantService.js");
        const insight = await getCityInsight(detectedCity);
        const checklist = await getRelocationChecklist(detectedCity, parsed.maxBudget);
        relocationChecklistObj = checklist;
        if (insight) {
          relocationText = `
            Relocation Insights for ${detectedCity}:
            - Avg PG Rent: ₹${insight.avgPgRent}/month
            - Avg Room Rent: ₹${insight.avgRoomRent}/month
            - Safety Score: ${insight.safetyScore}/10
            - Connectivity Score: ${insight.connectivityScore}/10
            - Student Areas: ${insight.studentAreas.join(", ")}
            - Professional Areas: ${insight.professionalAreas.join(", ")}
            - Transport: ${insight.transportGuide}
            - Food Scene: ${insight.foodScene || "Local mess & street food options abundant"}
          `;
        }
      } catch (e) {
        console.error("RAG relocation lookup failed:", e);
      }
    }

    // Build Chat History Text
    const historyText = session.messages.slice(-8).map((m: any) => `${m.sender.toUpperCase()}: ${m.body}`).join("\n");

    // Gemini API Call
    const prompt = `
${SYSTEM_PROMPT}

Database Context:
=== Active Properties matching user criteria ===
${listingsText || "No active properties in database matching user constraints."}

=== Active Roommates matching user criteria ===
${roommatesText || "No active roommates in database."}

=== Relocation Insights ===
${relocationText || "No specific relocation details requested."}

Conversation History:
${historyText || "No prior messages."}

Current User Message:
"${message}"

Remember to format your response ONLY as valid JSON.
Ensure you only output 'listingIds' or 'roommateUserIds' that are EXACTLY matched to the database IDs in the context above.
If the conversation is just beginning, output a beautiful, concise, 2-4 word 'title' for this chat session. Otherwise, output null or omit the title key.
`;

    let responseJson: any = {
      reply: "I'm having a hard time connecting to my memory banks right now. How can I help you find a room or flatmate today?",
      listingIds: [],
      roommateUserIds: [],
      checklist: null,
      title: null
    };

    if (env.GEMINI_API_KEY) {
      try {
        const fetchUrl = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;
        const resObj = await fetch(fetchUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: "application/json" }
          })
        });

        if (resObj.ok) {
          const rawData = await resObj.json() as any;
          const textResponse = rawData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (textResponse) {
            try {
              responseJson = JSON.parse(textResponse);
            } catch (jsonErr) {
              console.error("Failed to parse Gemini JSON:", jsonErr, "Raw response:", textResponse);
              // Fallback regex attempt if Gemini wrapped JSON in markdown code blocks
              const cleanText = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
              responseJson = JSON.parse(cleanText);
            }
          }
        } else {
          console.error("Gemini Assistant request failed with status:", resObj.status, await resObj.text());
        }
      } catch (gemErr) {
        console.error("Gemini Assistant execution failed:", gemErr);
      }
    }

    // Save user message to session
    session.messages.push({
      sender: "user",
      body: message
    });

    // Resolve listings & roommates from Mongoose based on Gemini output
    const verifiedListingIds: Types.ObjectId[] = [];
    const verifiedRoommateIds: Types.ObjectId[] = [];

    if (responseJson.listingIds && Array.isArray(responseJson.listingIds)) {
      for (const lid of responseJson.listingIds) {
        if (Types.ObjectId.isValid(lid)) {
          const exists = await Listing.exists({ _id: lid, isActive: true });
          if (exists) verifiedListingIds.push(new Types.ObjectId(lid));
        }
      }
    }

    if (responseJson.roommateUserIds && Array.isArray(responseJson.roommateUserIds)) {
      for (const rid of responseJson.roommateUserIds) {
        if (Types.ObjectId.isValid(rid)) {
          const exists = await User.exists({ _id: rid });
          if (exists) verifiedRoommateIds.push(new Types.ObjectId(rid));
        }
      }
    }

    // Save assistant message to session
    session.messages.push({
      sender: "assistant",
      body: responseJson.reply,
      listings: verifiedListingIds,
      roommates: verifiedRoommateIds,
      checklist: responseJson.checklist || relocationChecklistObj || undefined
    });

    // Update title if Gemini provided a better title and session is fresh
    if (responseJson.title && (isNewSession || session.title.includes("..."))) {
      session.title = responseJson.title;
    }

    // If guest just logged in during conversation, link the session to userId
    if (userId && !session.userId) {
      session.userId = new Types.ObjectId(userId);
    }

    await session.save();

    // Populate actual items for UI response
    const populatedSession = await AIChatSession.findById(session._id)
      .populate({
        path: "messages.listings",
        select: "title rent city locality images amenities foodIncluded furnished averageRating nearestMetro contactUnlocked studentFriendly"
      })
      .populate({
        path: "messages.roommates",
        select: "name email phone"
      });

    res.json({
      success: true,
      chatSessionId: session._id.toString(),
      reply: responseJson.reply,
      listings: await Listing.find({ _id: { $in: verifiedListingIds } }).select("title rent city locality images amenities foodIncluded furnished averageRating nearestMetro contactUnlocked studentFriendly"),
      roommates: await Promise.all(verifiedRoommateIds.map(async (rid) => {
        const u = await User.findById(rid).select("name");
        const p = await RoommateProfile.findOne({ userId: rid });
        return {
          userId: rid.toString(),
          name: u?.name || "Roommate Seeker",
          profile: p
        };
      })),
      checklist: responseJson.checklist || relocationChecklistObj,
      session: populatedSession
    });

  } catch (e) {
    next(e);
  }
}

export async function getSessions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;
    const { sessionId } = req.query;

    if (!userId && !sessionId) {
      res.status(400).json({ success: false, message: "Authorization or Session ID required." });
      return;
    }

    const query: any = userId ? { userId } : { sessionId, userId: { $exists: false } };
    const sessions = await AIChatSession.find(query).select("title updatedAt createdAt").sort({ updatedAt: -1 });
    res.json({ success: true, sessions });
  } catch (e) {
    next(e);
  }
}

export async function getSessionById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;
    const { sessionId } = req.query;
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!idParam || !Types.ObjectId.isValid(idParam)) {
      res.status(400).json({ success: false, message: "Invalid Chat Session ID." });
      return;
    }

    const session = await AIChatSession.findOne({
      _id: idParam,
      ...(userId ? { userId } : { sessionId })
    })
    .populate({
      path: "messages.listings",
      select: "title rent city locality images amenities foodIncluded furnished averageRating nearestMetro contactUnlocked studentFriendly"
    })
    .populate({
      path: "messages.roommates",
      select: "name email phone"
    });

    if (!session) {
      res.status(404).json({ success: false, message: "Chat Session not found." });
      return;
    }

    // Convert populated user roommates to include roommate profile
    const populatedMessages = await Promise.all(session.messages.map(async (m: any) => {
      if (m.sender === "assistant" && m.roommates && m.roommates.length > 0) {
        const resolvedRoommates = await Promise.all(m.roommates.map(async (u: any) => {
          const profile = await RoommateProfile.findOne({ userId: u._id });
          return {
            userId: u._id.toString(),
            name: u.name,
            profile
          };
        }));
        return {
          ...m.toObject(),
          roommates: resolvedRoommates
        };
      }
      return m.toObject();
    }));

    res.json({
      success: true,
      session: {
        ...session.toObject(),
        messages: populatedMessages
      }
    });
  } catch (e) {
    next(e);
  }
}

export async function deleteSession(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;
    const { sessionId } = req.query;
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!idParam || !Types.ObjectId.isValid(idParam)) {
      res.status(400).json({ success: false, message: "Invalid Chat Session ID." });
      return;
    }

    const result = await AIChatSession.findOneAndDelete({
      _id: idParam,
      ...(userId ? { userId } : { sessionId })
    });

    if (!result) {
      res.status(404).json({ success: false, message: "Chat Session not found or unauthorized." });
      return;
    }

    res.json({ success: true, message: "Chat Session deleted successfully." });
  } catch (e) {
    next(e);
  }
}
