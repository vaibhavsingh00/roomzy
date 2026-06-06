"use client";

import { usePathname } from "next/navigation";

export function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fullBleed = pathname === "/reels";
  const isHome = pathname === "/";

  return (
    <main
      className={`min-h-screen ${
        fullBleed ? "" : isHome ? "" : "pt-[72px] pb-20 md:pb-0"
      }`}
    >
      {children}
    </main>
  );
}
