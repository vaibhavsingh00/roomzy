"use client";

export function ListingCardSkeleton() {
  return (
    <div className="bg-white border border-slate-200/50 rounded-3xl overflow-hidden shadow-sm animate-pulse">
      {/* Skeleton Image Canvas */}
      <div className="relative aspect-[4/3] bg-slate-100/90 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-slate-200/60" />
      </div>

      {/* Skeleton Copy Padding */}
      <div className="p-5 space-y-4">
        {/* City & Type Tagline */}
        <div className="flex gap-2">
          <div className="h-3 w-16 bg-slate-200/80 rounded-lg" />
          <div className="h-3 w-24 bg-slate-200/80 rounded-lg" />
        </div>

        {/* Title Line */}
        <div className="h-5 w-4/5 bg-slate-200 rounded-xl" />

        {/* Brand Divider */}
        <div className="w-full h-px bg-slate-100" />

        {/* Budget & Ratings row */}
        <div className="flex justify-between items-center pt-1">
          <div className="space-y-1.5">
            <div className="h-2 w-12 bg-slate-200/60 rounded-md" />
            <div className="h-4.5 w-20 bg-slate-200 rounded-lg" />
          </div>
          <div className="h-7.5 w-14 bg-slate-200/70 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
