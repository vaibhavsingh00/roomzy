import { createHash } from "crypto";
import { env } from "../../config/env.js";
import { IListing } from "../../models/Listing.js";
import { Listing } from "../../models/Listing.js";

const EMBEDDING_DIM = 384;

export function buildListingEmbeddingText(listing: IListing): string {
  const amenities = (listing.amenities ?? []).join(", ");
  return [
    listing.title,
    listing.description,
    listing.city,
    listing.locality ?? "",
    listing.address,
    listing.nearLandmark ?? "",
    listing.nearestMetro ?? "",
    listing.nearestCollege ?? "",
    listing.nearestOffice ?? "",
    `rent ${listing.rent}`,
    `room ${listing.roomType}`,
    `gender ${listing.gender}`,
    listing.foodIncluded ? "food included mess" : "no food",
    listing.furnished ? "furnished" : "unfurnished",
    amenities,
    listing.studentFriendly ? "student friendly quiet study" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Deterministic feature vector when no cloud embedding API is configured */
function buildLocalEmbedding(text: string): number[] {
  const tokens = text
    .toLowerCase()
    .replace(/[^\w\s\u0900-\u097F]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);

  const vec = new Array(EMBEDDING_DIM).fill(0);
  for (const token of tokens) {
    const hash = createHash("sha256").update(token).digest();
    for (let i = 0; i < 4; i++) {
      const idx = hash.readUInt16BE(i * 2) % EMBEDDING_DIM;
      vec[idx] += 1;
    }
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export async function embedText(text: string): Promise<{ vector: number[]; model: string }> {
  const provider = env.EMBEDDING_PROVIDER;

  if (provider === "gemini" && env.GEMINI_API_KEY) {
    const vector = await embedWithGemini(text);
    if (vector) return { vector, model: "text-embedding-004" };
  }

  if ((provider === "openai" || !env.GEMINI_API_KEY) && env.OPENAI_API_KEY) {
    const vector = await embedWithOpenAI(text);
    if (vector) return { vector, model: "text-embedding-3-small" };
  }

  return { vector: buildLocalEmbedding(text), model: "local-hashing-v1" };
}

async function embedWithGemini(text: string): Promise<number[] | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "models/text-embedding-004",
          content: { parts: [{ text: text.slice(0, 8000) }] },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { embedding?: { values?: number[] } };
    return data.embedding?.values ?? null;
  } catch {
    return null;
  }
}

async function embedWithOpenAI(text: string): Promise<number[] | null> {
  try {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "text-embedding-3-small",
        input: text.slice(0, 8000),
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: { embedding?: number[] }[] };
    return data.data?.[0]?.embedding ?? null;
  } catch {
    return null;
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export async function indexListingEmbedding(listingId: string): Promise<void> {
  const listing = await Listing.findById(listingId);
  if (!listing || !listing.isActive) return;

  const text = buildListingEmbeddingText(listing);
  const { vector, model } = await embedText(text);

  listing.embedding = vector;
  listing.embeddingModel = model;
  listing.embeddingText = text;
  listing.embeddingUpdatedAt = new Date();
  await listing.save();
}

export async function indexAllListings(): Promise<{ indexed: number }> {
  const listings = await Listing.find({ isActive: true }).select("+embedding");
  let indexed = 0;
  for (const l of listings) {
    await indexListingEmbedding(l._id.toString());
    indexed++;
  }
  return { indexed };
}

export async function vectorSearchListings(
  queryText: string,
  candidateIds: string[],
  limit = 50
): Promise<{ id: string; similarity: number }[]> {
  const { vector: queryVec } = await embedText(queryText);

  const listings = await Listing.find({
    _id: { $in: candidateIds },
    isActive: true,
  }).select("+embedding");

  const scored = listings
    .map((l) => {
      const sim = l.embedding?.length
        ? cosineSimilarity(queryVec, l.embedding)
        : cosineSimilarity(queryVec, buildLocalEmbedding(buildListingEmbeddingText(l)));
      return { id: l._id.toString(), similarity: sim };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return scored;
}
