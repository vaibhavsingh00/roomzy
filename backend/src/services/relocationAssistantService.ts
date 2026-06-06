import { getCityInsight, searchRemoteListings } from "./remoteSearchService.js";

export interface RelocationContext {
  fromCity?: string;
  toCity?: string;
  budget?: number;
  purpose?: "internship" | "job" | "study" | "general";
  college?: string;
  office?: string;
  message: string;
}

function extractContext(message: string): RelocationContext {
  const lower = message.toLowerCase();
  const ctx: RelocationContext = { message };

  const moving = lower.match(/moving\s+from\s+(\w+)\s+to\s+(\w+)/i);
  if (moving) {
    ctx.fromCity = capitalize(moving[1]);
    ctx.toCity = capitalize(moving[2]);
  }

  const toOnly = lower.match(/(?:to|in)\s+(\w+)(?:\s+for|\s*$)/i);
  if (!ctx.toCity && toOnly) ctx.toCity = capitalize(toOnly[1]);

  const fromOnly = lower.match(/from\s+(\w+)/i);
  if (!ctx.fromCity && fromOnly) ctx.fromCity = capitalize(fromOnly[1]);

  if (lower.includes("internship")) ctx.purpose = "internship";
  else if (lower.includes("job") || lower.includes("work")) ctx.purpose = "job";
  else if (lower.includes("college") || lower.includes("study")) ctx.purpose = "study";

  const budgetMatch = lower.match(/budget\s*₹?\s*(\d+)/i) || lower.match(/₹\s*(\d+)/);
  if (budgetMatch) ctx.budget = Number(budgetMatch[1]);

  if (lower.includes("amity")) ctx.college = "Amity University";
  if (lower.includes("infosys")) ctx.office = "Infosys";
  if (lower.includes("sector 62")) ctx.office = "Sector 62";

  return ctx;
}

function capitalize(s: string): string {
  const map: Record<string, string> = {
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
  };
  return map[s.toLowerCase()] ?? s.charAt(0).toUpperCase() + s.slice(1);
}

export async function getRelocationChecklist(toCity: string, budget?: number) {
  const insight = await getCityInsight(toCity);
  const depositEstimate = budget ? budget * 2 : (insight?.avgPgRent ?? 8000) * 2;
  const firstMonth = budget ?? insight?.avgPgRent ?? 8000;

  return {
    city: toCity,
    documents: [
      "Government ID (Aadhaar / Passport)",
      "College offer letter or company joining letter",
      "Passport-size photographs (4–6)",
      "Local address proof (if available)",
      "Emergency contact details",
    ],
    financials: {
      securityDepositEstimate: depositEstimate,
      firstMonthRentEstimate: firstMonth,
      suggestedBudgetBuffer: Math.round(firstMonth * 0.2),
      currency: "INR",
    },
    transport: insight?.transportGuide ?? "Research metro/bus routes before signing.",
    essentials: [
      "Grocery store within 1 km",
      "ATM / UPI-friendly shops",
      "Medical clinic or pharmacy",
      "Laundry service",
      "Metro or bus stop proximity",
    ],
    localityTips: insight?.studentAreas ?? [],
    professionalTips: insight?.professionalAreas ?? [],
  };
}

export async function recommendLocalities(input: {
  budget: number;
  college?: string;
  office?: string;
  city: string;
  lifestyle?: string;
}) {
  const insight = await getCityInsight(input.city);
  if (!insight) {
    return { localities: [], listings: [], message: "City data not available yet." };
  }

  let areas = insight.professionalAreas;
  if (input.college) areas = [...insight.studentAreas, ...insight.colleges.slice(0, 2)];
  if (input.office) areas = insight.professionalAreas;

  const maxRent = input.budget;
  const { listings } = await searchRemoteListings({
    city: input.city,
    maxRent,
    verifiedOwners: true,
    limit: 8,
  });

  return {
    recommendedLocalities: areas.slice(0, 4),
    avgPgRent: insight.avgPgRent,
    safetyScore: insight.safetyScore,
    connectivityScore: insight.connectivityScore,
    listings,
    reasoning: buildReasoning(input, insight),
  };
}

function buildReasoning(
  input: { budget: number; college?: string; office?: string; city: string },
  insight: NonNullable<Awaited<ReturnType<typeof getCityInsight>>>
): string {
  const parts = [
    `For ${input.city}, average PG rent is around ₹${insight.avgPgRent}/month.`,
    `Safety score: ${insight.safetyScore}/10 · Connectivity: ${insight.connectivityScore}/10.`,
  ];
  if (input.office) parts.push(`Working near ${input.office} — prioritize ${insight.professionalAreas[0]}.`);
  if (input.college) parts.push(`Studying near ${input.college} — look at ${insight.studentAreas[0]}.`);
  parts.push(`Within your ₹${input.budget} budget, verified PGs with metro access offer the best value.`);
  return parts.join(" ");
}

export async function chatWithRelocationAssistant(message: string) {
  const ctx = extractContext(message);

  if (!ctx.toCity) {
    return {
      reply:
        "Tell me where you're moving — e.g. \"I'm moving from Kanpur to Noida for an internship\" — and I'll recommend areas, rent estimates, and PGs.",
      context: ctx,
      recommendations: [],
    };
  }

  const insight = await getCityInsight(ctx.toCity);
  const maxRent = ctx.budget ?? (insight?.avgPgRent ?? 10000) + 2000;

  const nearQuery = ctx.office ?? ctx.college ?? undefined;
  const { listings } = await searchRemoteListings({
    city: ctx.toCity,
    maxRent,
    nearLandmark: nearQuery,
    remoteBookingOnly: true,
    limit: 5,
  });

  const areas =
    ctx.purpose === "internship" || ctx.purpose === "study"
      ? insight?.studentAreas
      : insight?.professionalAreas;

  const replyParts = [
    ctx.fromCity
      ? `Relocating from **${ctx.fromCity}** to **${ctx.toCity}** — here's your guide.`
      : `Here's your relocation guide for **${ctx.toCity}**.`,
    "",
    insight
      ? `**Average PG rent:** ₹${insight.avgPgRent}/mo · **Room rent:** ₹${insight.avgRoomRent}/mo`
      : "",
    insight ? `**Safety:** ${insight.safetyScore}/10 · **Connectivity:** ${insight.connectivityScore}/10` : "",
    "",
    `**Recommended areas:** ${areas?.slice(0, 3).join(", ") ?? "Explore top localities on the map"}`,
    insight?.metroLines?.length
      ? `**Metro:** ${insight.metroLines.join("; ")}`
      : "",
    insight?.foodScene ? `**Food:** ${insight.foodScene}` : "",
    "",
    `**Budget tip:** Plan ₹${Math.round(maxRent * 2)} deposit + ₹${maxRent} first month.`,
    listings.length > 0
      ? `Found **${listings.length}** PGs matching your profile with remote booking.`
      : "Browse listings in Remote Search to see live availability.",
  ].filter(Boolean);

  if (process.env.OPENAI_API_KEY) {
    try {
      const enhanced = await enhanceWithOpenAI(message, replyParts.join("\n"), ctx);
      if (enhanced) {
        return {
          reply: enhanced,
          context: ctx,
          insight,
          recommendations: listings,
          checklist: await getRelocationChecklist(ctx.toCity, ctx.budget),
        };
      }
    } catch {
      /* fall through to rule-based */
    }
  }

  return {
    reply: replyParts.join("\n"),
    context: ctx,
    insight,
    recommendations: listings,
    checklist: await getRelocationChecklist(ctx.toCity, ctx.budget),
  };
}

async function enhanceWithOpenAI(
  userMessage: string,
  baseReply: string,
  ctx: RelocationContext
): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are Roomzy's relocation assistant for India. Be concise, practical, use bullet points. Include rent, areas, metro, and safety. No fluff.",
        },
        {
          role: "user",
          content: `User: ${userMessage}\n\nData:\n${baseReply}\n\nContext: ${JSON.stringify(ctx)}`,
        },
      ],
      max_tokens: 600,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? null;
}

export async function recommendCity(input: {
  budget: number;
  college?: string;
  officeLocation?: string;
  lifestyle?: string;
  preferredCities?: string[];
}) {
  const insights = await Promise.all(
    (input.preferredCities?.length
      ? input.preferredCities
      : ["Noida", "Bangalore", "Pune", "Hyderabad"]
    ).map((c) => getCityInsight(c))
  );

  const scored = insights
    .filter(Boolean)
    .map((insight) => {
      let score = 0;
      if (insight!.avgPgRent <= input.budget) score += 30;
      else score += Math.max(0, 30 - (insight!.avgPgRent - input.budget) / 500);
      score += insight!.safetyScore * 5;
      score += insight!.connectivityScore * 5;
      if (input.officeLocation && insight!.professionalAreas.some((a) => a.toLowerCase().includes(input.officeLocation!.toLowerCase().split(" ")[0]))) {
        score += 15;
      }
      return { insight: insight!, score };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0]?.insight;
  if (!top) return { bestCity: null, rankings: [] };

  const rec = await recommendLocalities({
    budget: input.budget,
    college: input.college,
    office: input.officeLocation,
    city: top.city,
    lifestyle: input.lifestyle,
  });

  return {
    bestCity: top.city,
    rankings: scored.map((s) => ({
      city: s.insight.city,
      score: Math.round(s.score),
      avgPgRent: s.insight.avgPgRent,
      safetyScore: s.insight.safetyScore,
    })),
    recommendation: rec,
  };
}
