import { env } from "../../config/env.js";

export interface ParsedRoomQuery {
  city?: string;
  locality?: string;
  landmark?: string;
  maxBudget?: number;
  minBudget?: number;
  foodIncluded?: boolean;
  furnished?: boolean;
  wifi?: boolean;
  ac?: boolean;
  nearMetro?: boolean;
  maxMetroDistanceKm?: number;
  quiet?: boolean;
  studentFriendly?: boolean;
  gender?: "male" | "female" | "unisex";
  rawQuery: string;
}

const CITY_MAP: Record<string, string> = {
  noida: "Noida",
  bangalore: "Bangalore",
  bengaluru: "Bangalore",
  pune: "Pune",
  mumbai: "Mumbai",
  delhi: "Delhi",
  hyderabad: "Hyderabad",
  jaipur: "Jaipur",
  lucknow: "Lucknow",
  kanpur: "Kanpur",
  gurgaon: "Delhi",
};

export function parseRoomQueryRules(query: string): ParsedRoomQuery {
  const q = query.toLowerCase();
  const result: ParsedRoomQuery = { rawQuery: query };

  for (const [key, city] of Object.entries(CITY_MAP)) {
    if (q.includes(key)) {
      result.city = city;
      break;
    }
  }

  const sectorMatch = q.match(/sector\s*(\d+)/i);
  if (sectorMatch) {
    result.locality = `Sector ${sectorMatch[1]}`;
    result.landmark = result.locality;
  }

  const underMatch =
    q.match(/(?:under|below|andar|se kam|within)\s*₹?\s*(\d+)/i) ||
    q.match(/₹\s*(\d+)\s*(?:ke andar|tak|under)/i);
  if (underMatch) result.maxBudget = Number(underMatch[1]);

  const budgetMatch = q.match(/₹?\s*(\d+)\s*(?:\/|per)?\s*(?:month|mo)/i);
  if (budgetMatch && !result.maxBudget) result.maxBudget = Number(budgetMatch[1]);

  if (/food|mess|khana|भोजन/.test(q)) result.foodIncluded = true;
  if (/furnish/.test(q)) result.furnished = true;
  if (/wifi|wi-fi|internet/.test(q)) result.wifi = true;
  if (/\bac\b|air condition/.test(q)) result.ac = true;
  if (/metro|station/.test(q)) {
    result.nearMetro = true;
    result.maxMetroDistanceKm = 1.5;
  }
  if (/quiet|peaceful|shaant|cat prep|study/.test(q)) {
    result.quiet = true;
    result.studentFriendly = true;
  }
  if (/student/.test(q)) result.studentFriendly = true;

  const nearMatch = q.match(/near\s+(.+?)(?:\s+under|\s+in\s|$)/i);
  if (nearMatch) result.landmark = nearMatch[1].trim();

  if (q.includes("infosys")) {
    result.landmark = "Infosys";
    if (!result.city && q.includes("pune")) result.city = "Pune";
  }

  if (/girls?|female|ladies/.test(q)) result.gender = "female";
  if (/boys?|male|gents/.test(q)) result.gender = "male";

  return result;
}

export async function parseRoomQuery(query: string): Promise<ParsedRoomQuery> {
  const rules = parseRoomQueryRules(query);

  if (env.GEMINI_API_KEY) {
    const llm = await parseWithGemini(query);
    if (llm) return { ...rules, ...llm, rawQuery: query };
  }

  if (env.OPENAI_API_KEY) {
    const llm = await parseWithOpenAI(query);
    if (llm) return { ...rules, ...llm, rawQuery: query };
  }

  return rules;
}

async function parseWithGemini(query: string): Promise<Partial<ParsedRoomQuery> | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Extract PG search preferences from this query (Hindi/English). Return ONLY valid JSON with keys: city, locality, landmark, maxBudget, foodIncluded, furnished, wifi, ac, nearMetro, quiet, studentFriendly, gender. Query: "${query}"`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text) as Partial<ParsedRoomQuery>;
  } catch {
    return null;
  }
}

async function parseWithOpenAI(query: string): Promise<Partial<ParsedRoomQuery> | null> {
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Extract PG room search filters from user query. JSON keys: city, locality, landmark, maxBudget, foodIncluded, furnished, wifi, ac, nearMetro, quiet, studentFriendly, gender.",
          },
          { role: "user", content: query },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content) as Partial<ParsedRoomQuery>;
  } catch {
    return null;
  }
}
