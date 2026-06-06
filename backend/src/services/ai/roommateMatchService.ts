import { RoommateProfile, IRoommateProfile } from "../../models/RoommateProfile.js";
import { User } from "../../models/User.js";

export const ROOMMATE_WEIGHTS = {
  sleep: 0.18,
  smoking: 0.14,
  drinking: 0.1,
  cleanliness: 0.16,
  occupation: 0.1,
  food: 0.14,
  noise: 0.12,
  budget: 0.06,
} as const;

export interface CompatibilityFactor {
  key: string;
  label: string;
  score: number;
  weight: number;
  matched: boolean;
  detail?: string;
}

export interface RoommateMatchResult {
  userId: string;
  name: string;
  compatibilityScore: number;
  factors: CompatibilityFactor[];
  reasons: string[];
  concerns: string[];
  profile: Partial<IRoommateProfile>;
}

function sleepCompatibility(
  a: IRoommateProfile["sleepSchedule"],
  b: IRoommateProfile["sleepSchedule"]
): CompatibilityFactor {
  const matched = a === b;
  return {
    key: "sleep",
    label: "Sleep schedule",
    score: matched ? 1 : 0.35,
    weight: ROOMMATE_WEIGHTS.sleep,
    matched,
    detail: matched ? `Both ${a.replace("_", " ")}` : `${a} vs ${b}`,
  };
}

function boolCompatibility(
  key: string,
  label: string,
  weight: number,
  a: boolean,
  b: boolean,
  labelYes: string,
  labelNo: string
): CompatibilityFactor {
  const matched = a === b;
  return {
    key,
    label,
    score: matched ? 1 : a === false && b === true ? 0.1 : 0.4,
    weight,
    matched,
    detail: matched ? (a ? labelYes : labelNo) : "Mismatch",
  };
}

const cleanlinessOrder = { low: 0, medium: 1, high: 2 };

function cleanlinessCompatibility(
  a: IRoommateProfile["cleanliness"],
  b: IRoommateProfile["cleanliness"]
): CompatibilityFactor {
  const diff = Math.abs(cleanlinessOrder[a] - cleanlinessOrder[b]);
  const score = diff === 0 ? 1 : diff === 1 ? 0.65 : 0.25;
  return {
    key: "cleanliness",
    label: "Cleanliness",
    score,
    weight: ROOMMATE_WEIGHTS.cleanliness,
    matched: diff <= 1,
    detail: diff === 0 ? `Both ${a}` : `${a} vs ${b}`,
  };
}

const noiseOrder = { quiet: 0, moderate: 1, social: 2 };

function noiseCompatibility(
  a: IRoommateProfile["noisePreference"],
  b: IRoommateProfile["noisePreference"]
): CompatibilityFactor {
  const diff = Math.abs(noiseOrder[a] - noiseOrder[b]);
  const score = diff === 0 ? 1 : diff === 1 ? 0.55 : 0.2;
  return {
    key: "noise",
    label: "Noise preference",
    score,
    weight: ROOMMATE_WEIGHTS.noise,
    matched: diff <= 1,
    detail: `${a} vs ${b}`,
  };
}

function budgetCompatibility(a: number, b: number): CompatibilityFactor {
  const avg = (a + b) / 2;
  const diff = Math.abs(a - b);
  const ratio = avg > 0 ? diff / avg : 0;
  const score = clamp01(1 - ratio);
  return {
    key: "budget",
    label: "Budget range",
    score,
    weight: ROOMMATE_WEIGHTS.budget,
    matched: ratio <= 0.25,
    detail: `₹${a} vs ₹${b}`,
  };
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export function compareRoommateProfiles(
  profileA: IRoommateProfile,
  profileB: IRoommateProfile,
  nameB: string
): RoommateMatchResult {
  const factors: CompatibilityFactor[] = [
    sleepCompatibility(profileA.sleepSchedule, profileB.sleepSchedule),
    boolCompatibility(
      "smoking",
      "Smoking",
      ROOMMATE_WEIGHTS.smoking,
      profileA.smoking,
      profileB.smoking,
      "Both non-smokers",
      "Both smokers"
    ),
    boolCompatibility(
      "drinking",
      "Drinking",
      ROOMMATE_WEIGHTS.drinking,
      profileA.drinking,
      profileB.drinking,
      "Both drink",
      "Both don't drink"
    ),
    cleanlinessCompatibility(profileA.cleanliness, profileB.cleanliness),
    {
      key: "occupation",
      label: "Occupation",
      score: profileA.occupation === profileB.occupation ? 1 : 0.6,
      weight: ROOMMATE_WEIGHTS.occupation,
      matched: profileA.occupation === profileB.occupation,
      detail: `${profileA.occupation} & ${profileB.occupation}`,
    },
    {
      key: "food",
      label: "Food preference",
      score:
        profileA.foodPreference === profileB.foodPreference
          ? 1
          : profileA.foodPreference === "vegan" || profileB.foodPreference === "vegan"
            ? 0.3
            : 0.5,
      weight: ROOMMATE_WEIGHTS.food,
      matched: profileA.foodPreference === profileB.foodPreference,
      detail: `${profileA.foodPreference} vs ${profileB.foodPreference}`,
    },
    noiseCompatibility(profileA.noisePreference, profileB.noisePreference),
    budgetCompatibility(profileA.monthlyBudget, profileB.monthlyBudget),
  ];

  const totalW = factors.reduce((s, f) => s + f.weight, 0);
  const score = Math.round(
    (factors.reduce((s, f) => s + f.score * f.weight, 0) / totalW) * 100
  );

  const reasons = factors
    .filter((f) => f.matched && f.score >= 0.6)
    .map((f) => {
      if (f.key === "sleep" && f.matched) return "Similar sleep schedule";
      if (f.key === "smoking" && f.matched && !profileA.smoking) return "Non-smoker match";
      if (f.key === "cleanliness" && f.score >= 0.65) return "Similar cleanliness level";
      if (f.key === "occupation" && f.matched) return `Both ${profileA.occupation}s`;
      if (f.key === "food" && f.matched) return "Same food preference";
      if (f.key === "budget" && f.matched) return "Same budget range";
      return f.detail ?? f.label;
    })
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 5);

  const concerns: string[] = [];
  if (profileA.smoking !== profileB.smoking) concerns.push("Smoking preference differs");
  if (profileA.noisePreference === "quiet" && profileB.noisePreference === "social") {
    concerns.push("One prefers quiet while the other prefers social environment");
  }
  if (profileA.foodPreference !== profileB.foodPreference) {
    concerns.push("Different food preferences");
  }
  if (Math.abs(profileA.monthlyBudget - profileB.monthlyBudget) / profileA.monthlyBudget > 0.35) {
    concerns.push("Budget ranges differ significantly");
  }

  return {
    userId: profileB.userId.toString(),
    name: nameB,
    compatibilityScore: score,
    factors,
    reasons,
    concerns,
    profile: {
      sleepSchedule: profileB.sleepSchedule,
      occupation: profileB.occupation,
      monthlyBudget: profileB.monthlyBudget,
      preferredCity: profileB.preferredCity,
    },
  };
}

export async function findRoommateMatches(
  userId: string,
  limit = 10
): Promise<RoommateMatchResult[]> {
  const myProfile = await RoommateProfile.findOne({ userId, isActive: true });
  if (!myProfile) return [];

  const filter: Record<string, unknown> = {
    isActive: true,
    userId: { $ne: userId },
  };
  if (myProfile.preferredCity) {
    filter.preferredCity = new RegExp(`^${myProfile.preferredCity}$`, "i");
  }

  const candidates = await RoommateProfile.find(filter).limit(50);
  const results: RoommateMatchResult[] = [];

  for (const candidate of candidates) {
    const user = await User.findById(candidate.userId).select("name");
    const match = compareRoommateProfiles(
      myProfile,
      candidate,
      user?.name ?? "User"
    );
    results.push(match);
  }

  return results.sort((a, b) => b.compatibilityScore - a.compatibilityScore).slice(0, limit);
}
