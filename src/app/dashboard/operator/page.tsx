"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bus } from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/DashboardShell";
import { fetchMyProfile } from "@/lib/api";
import type { UserProfile } from "@/types/booking";

const OPERATOR_NAV: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/operator", icon: "overview" },
  { label: "Company Profile", href: "/dashboard/operator/company", icon: "company" },
  { label: "Buses", href: "/dashboard/operator/buses", icon: "buses" },
  { label: "Routes", href: "/dashboard/operator/routes", icon: "routes" },
  { label: "Trips", href: "/dashboard/operator/trips", icon: "trips" },
  { label: "Bookings", href: "/dashboard/operator/bookings", icon: "bookings" },
];

export default function OperatorDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchMyProfile()
      .then((user) => {
        if (!active) return;
        if (user.role === "passenger") {
          router.replace("/dashboard/passenger");
          return;
        }
        setProfile(user);
      })
      .catch(() => {
        if (active) router.replace("/login?redirect=/dashboard/operator");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <DashboardShell roleLabel="OPERATOR DASHBOARD" navItems={OPERATOR_NAV}>
      {loading ? (
        <div className="h-32 animate-pulse rounded-[8px] border border-border bg-card" />
      ) : (
        <div className="rounded-[8px] border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-secondary-container text-on-secondary-container">
              <Bus className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Bus Operator Workspace
              </h1>
              <p className="text-xs text-muted-foreground">
                Signed in as {profile?.name} ({profile?.email}) · Role:{" "}
                <span className="font-semibold uppercase text-secondary">
                  {profile?.role}
                </span>
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-on-surface-variant">
            Your Bus Operator account is active. Fleet, route, trip, and
            booking management panels will be connected here next.
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
