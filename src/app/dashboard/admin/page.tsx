"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/DashboardShell";
import { fetchMyProfile } from "@/lib/api";
import type { UserProfile } from "@/types/booking";

const ADMIN_NAV: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
  { label: "Companies", href: "/dashboard/admin/companies", icon: "admin" },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchMyProfile()
      .then((user) => {
        if (!active) return;
        if (user.role !== "admin") {
          router.replace(
            user.role === "operator"
              ? "/dashboard/operator"
              : "/dashboard/passenger",
          );
          return;
        }
        setProfile(user);
      })
      .catch(() => {
        if (active) router.replace("/login?redirect=/dashboard/admin");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <DashboardShell roleLabel="ADMIN DASHBOARD" navItems={ADMIN_NAV}>
      {loading ? (
        <div className="h-32 animate-pulse rounded-[8px] border border-border bg-card" />
      ) : (
        <div className="rounded-[8px] border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Admin Control Center
              </h1>
              <p className="text-xs text-muted-foreground">
                Signed in as {profile?.name} ({profile?.email}) · Role:{" "}
                <span className="font-semibold uppercase text-primary">
                  {profile?.role}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
