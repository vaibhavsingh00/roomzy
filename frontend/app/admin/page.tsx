"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [users, setUsers] = useState<unknown[]>([]);
  const [reports, setReports] = useState<unknown[]>([]);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) router.push("/login");
    api<{ stats: Record<string, number> }>("/admin/dashboard").then((r) => setStats(r.stats));
    api<{ users: unknown[] }>("/admin/users").then((r) => setUsers(r.users));
    api<{ reports: unknown[] }>("/admin/reports").then((r) => setReports(r.reports));
  }, [user, loading, router]);

  if (!stats) return <div className="p-8">Loading admin…</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin panel</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        <Stat label="Users" value={stats.users} />
        <Stat label="Listings" value={stats.listings} />
        <Stat label="Revenue (₹)" value={(stats.revenuePaise ?? 0) / 100} />
        <Stat label="Bookings" value={stats.bookings} />
        <Stat label="Open reports" value={stats.openReports} />
      </div>
      <section className="mb-8">
        <h2 className="font-semibold mb-2">Recent users</h2>
        <ul className="text-sm space-y-1">
          {(users as { name: string; email: string; role: string }[]).slice(0, 10).map((u, i) => (
            <li key={i}>
              {u.name} ({u.email}) — {u.role}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-semibold mb-2">Reports</h2>
        <ul className="text-sm space-y-2">
          {(reports as { _id: string; reason: string; status: string }[]).map((r) => (
            <li key={r._id} className="border rounded p-2 flex justify-between">
              <span>{r.reason}</span>
              <span>{r.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white border rounded-xl p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
