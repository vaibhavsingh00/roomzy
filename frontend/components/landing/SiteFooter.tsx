import Link from "next/link";

const links = {
  Product: [
    { href: "/listings", label: "Explore" },
    { href: "/reels", label: "Reels" },
    { href: "/subscriptions", label: "Pricing" },
  ],
  Company: [
    { href: "/#about", label: "About" },
    { href: "/#about", label: "Careers" },
    { href: "/#about", label: "Press" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ],
};

export function SiteFooter() {
  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-200/60 pt-16 pb-28 md:pb-12 text-left">
      <div className="editorial-container">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <p className="font-display text-2xl font-bold tracking-wide uppercase text-slate-900">
              ROOM<span className="text-[#0056D6]">ZY</span>
            </p>
            <p className="text-slate-500 text-sm mt-4 leading-relaxed font-light">
              India&apos;s Smartest AI-Powered Room Discovery Platform. Built for India&apos;s next generation of renters.
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <p className="text-[10px] uppercase tracking-widest text-slate-900 font-bold mb-5">{title}</p>
              <ul className="space-y-3.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-slate-600 hover:text-[#0056D6] transition-colors font-semibold"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center gap-2 pt-8 border-t border-slate-200/80 text-center text-sm text-slate-500">
          <p>© 2026 Roomzy. All Rights Reserved.</p>
          <p className="text-xs text-slate-400 font-medium tracking-wide">Owned by Vaibhav Singh</p>
        </div>
      </div>
    </footer>
  );
}
