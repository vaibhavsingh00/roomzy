"use client";

export function RoommateCardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4 animate-pulse bg-slate-900/35 border-white/[0.04]">
      {/* Header Profile Row */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          {/* Roommate Name placeholder */}
          <div className="h-5 w-32 bg-slate-200/20 rounded-lg" />
          {/* Compatibility Score tag placeholder */}
          <div className="h-6 w-40 bg-slate-200/25 rounded-md mt-1.5" />
        </div>
        <div className="h-6 w-16 bg-slate-200/15 rounded-full" />
      </div>

      {/* Checklist items placeholder */}
      <div className="space-y-3.5 pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 rounded-full bg-slate-200/25 shrink-0" />
          <div className="h-3.5 w-5/6 bg-slate-200/15 rounded-md" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 rounded-full bg-slate-200/25 shrink-0" />
          <div className="h-3.5 w-2/3 bg-slate-200/15 rounded-md" />
        </div>
      </div>
    </div>
  );
}
