"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { api, getToken } from "@/lib/api";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { RoommateCardSkeleton } from "@/components/roommate/RoommateCardSkeleton";

interface RoommateMatch {
  userId: string;
  name: string;
  compatibilityScore: number;
  reasons: string[];
  concerns: string[];
}

type RoommateProfileForm = {
  sleepSchedule: "early_sleeper" | "night_owl";
  smoking: boolean;
  drinking: boolean;
  cleanliness: "low" | "medium" | "high";
  occupation: "student" | "professional" | "freelancer";
  foodPreference: "vegetarian" | "non_vegetarian" | "vegan";
  noisePreference: "quiet" | "moderate" | "social";
  genderPreference: "male" | "female" | "any";
  monthlyBudget: number;
  preferredCity: string;
  bio: string;
};

const defaultProfile: RoommateProfileForm = {
  sleepSchedule: "early_sleeper",
  smoking: false,
  drinking: false,
  cleanliness: "medium",
  occupation: "student",
  foodPreference: "vegetarian",
  noisePreference: "quiet",
  genderPreference: "any",
  monthlyBudget: 8000,
  preferredCity: "Noida",
  bio: "",
};

export default function RoommatePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<RoommateProfileForm>(defaultProfile);
  const [matches, setMatches] = useState<RoommateMatch[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [saved, setSaved] = useState(false);

  const loadMatches = useCallback(async () => {
    setLoadingMatches(true);
    try {
      const res = await api<{ matches: RoommateMatch[] }>("/ai/roommate-matches");
      setMatches(res.matches ?? []);
    } catch {
      setMatches([]);
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    api<{ profile: RoommateProfileForm | null }>("/ai/roommate-profile").then((r) => {
      if (r.profile) setProfile({ ...defaultProfile, ...r.profile });
    });
    loadMatches();
  }, [router, loadMatches]);

  const saveProfile = useCallback(async () => {
    await api("/ai/roommate-profile", { method: "POST", body: JSON.stringify(profile) });
    setSaved(true);
    loadMatches();
  }, [profile, loadMatches]);

  return (
    <div className="bg-ink min-h-screen pt-24 pb-24">
      <div className="editorial-container max-w-3xl">
        <Link href="/ai-match" className="text-mist text-sm hover:text-gold">
          ← AI Room Match
        </Link>
        <SectionLabel>Roommate compatibility</SectionLabel>
        <h1 className="font-display text-display-md text-snow mt-2 mb-8">
          Find your ideal roommate
        </h1>

        <form
          className="glass-panel rounded-2xl p-6 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            saveProfile();
          }}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Sleep</span>
              <select
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.sleepSchedule}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    sleepSchedule: e.target.value as "early_sleeper" | "night_owl",
                  })
                }
              >
                <option value="early_sleeper">Early sleeper</option>
                <option value="night_owl">Night owl</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Cleanliness</span>
              <select
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.cleanliness}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    cleanliness: e.target.value as "low" | "medium" | "high",
                  })
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Occupation</span>
              <select
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.occupation}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    occupation: e.target.value as "student" | "professional" | "freelancer",
                  })
                }
              >
                <option value="student">Student</option>
                <option value="professional">Professional</option>
                <option value="freelancer">Freelancer</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Food</span>
              <select
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.foodPreference}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    foodPreference: e.target.value as "vegetarian" | "non_vegetarian" | "vegan",
                  })
                }
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="non_vegetarian">Non-vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Noise</span>
              <select
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.noisePreference}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    noisePreference: e.target.value as "quiet" | "moderate" | "social",
                  })
                }
              >
                <option value="quiet">Quiet</option>
                <option value="moderate">Moderate</option>
                <option value="social">Social</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-mist text-xs uppercase tracking-wider">Monthly budget ₹</span>
              <input
                type="number"
                className="mt-1 w-full bg-ink border border-white/10 rounded-xl px-3 py-2.5 text-snow min-h-[44px]"
                value={profile.monthlyBudget}
                onChange={(e) =>
                  setProfile({ ...profile, monthlyBudget: Number(e.target.value) })
                }
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-mist">
              <input
                type="checkbox"
                checked={profile.smoking}
                onChange={(e) => setProfile({ ...profile, smoking: e.target.checked })}
                className="accent-gold"
              />
              Smoking
            </label>
            <label className="flex items-center gap-2 text-sm text-mist">
              <input
                type="checkbox"
                checked={profile.drinking}
                onChange={(e) => setProfile({ ...profile, drinking: e.target.checked })}
                className="accent-gold"
              />
              Drinking
            </label>
          </div>
          <input
            placeholder="Preferred city"
            className="w-full bg-ink border border-white/10 rounded-xl px-4 py-3 text-snow"
            value={profile.preferredCity}
            onChange={(e) => setProfile({ ...profile, preferredCity: e.target.value })}
          />
          <button type="submit" className="w-full bg-gold text-ink py-3 rounded-full font-medium min-h-[48px]">
            {saved ? "Profile saved — refresh matches" : "Save & find matches"}
          </button>
        </form>

        <section className="mt-12 space-y-4">
          <h2 className="font-display text-2xl text-snow">Compatible roommates</h2>
          
          {loadingMatches ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <RoommateCardSkeleton key={i} />
              ))}
            </div>
          ) : matches.length === 0 ? (
            <p className="text-mist text-sm">Save your profile to see compatibility scores.</p>
          ) : (
            matches.map((m, i) => (
              <motion.div
                key={m.userId}
                initial={{ opacity: 0, y: 12, z: 0 }}
                animate={{ opacity: 1, y: 0, z: 0 }}
                transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ willChange: "transform, opacity" }}
                className="glass-panel rounded-2xl p-5"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-display text-lg text-snow">{m.name}</p>
                    <p className={`text-2xl font-display mt-1 ${m.compatibilityScore >= 85 ? "text-emerald-400" : "text-gold"}`}>
                      {m.compatibilityScore}% compatible
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1">
                  {m.reasons.map((r) => (
                    <li key={r} className="text-sm text-snow/85">
                      <span className="text-emerald-400">✓</span> {r}
                    </li>
                  ))}
                </ul>
                {m.concerns.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {m.concerns.map((c) => (
                      <li key={c} className="text-xs text-amber-200/80">
                        ⚠ {c}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
