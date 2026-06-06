"use client";

export function MatchResultCardSkeleton() {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden flex flex-col md:flex-row animate-pulse">
      {/* Image Block */}
      <div className="relative w-full md:w-48 h-44 md:h-auto bg-slate-100/90 shrink-0 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full bg-slate-200/50" />
      </div>

      {/* Content Details Block */}
      <div className="p-5 flex-1 flex flex-col space-y-4">
        <div>
          {/* Listing Title */}
          <div className="h-5.5 w-3/4 bg-slate-200 rounded-xl" />
          {/* Metadata Subtitle */}
          <div className="h-3 w-1/2 bg-slate-200/70 rounded-lg mt-2.5" />
        </div>

        {/* Reasons Bullet Checklists */}
        <div className="space-y-2.5 py-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-slate-200/80 shrink-0" />
            <div className="h-3 w-5/6 bg-slate-200/60 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-slate-200/80 shrink-0" />
            <div className="h-3 w-2/3 bg-slate-200/60 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-slate-200/80 shrink-0" />
            <div className="h-3 w-3/4 bg-slate-200/60 rounded-md" />
          </div>
        </div>

        {/* View Details full-width premium button placeholder */}
        <div className="h-10 w-full bg-slate-200 rounded-full mt-2" />
      </div>
    </div>
  );
}
