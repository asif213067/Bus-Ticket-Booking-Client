"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bus, Clock } from "lucide-react";
import { fetchLocations, searchTrips } from "@/lib/api";
import { getDistrictBangla } from "@/lib/districts";
import { formatBDT } from "@/lib/format";
import type { TripSummary } from "@/types/booking";

interface CorridorTarget {
  from: string;
  to: string;
}

// Balanced 6 intercity corridors across divisions verified against DB routes & schedules
// (Sylhet->Moulvibazar and Rajshahi->Bogura have 0 trips in DB, so Bogura->Rangpur and Jashore->Khulna are included)
const CORRIDOR_TARGETS: CorridorTarget[] = [
  { from: "Dhaka", to: "Chattogram" },
  { from: "Dhaka", to: "Sylhet" },
  { from: "Dhaka", to: "Rajshahi" },
  { from: "Chattogram", to: "Cox's Bazar" },
  { from: "Bogura", to: "Rangpur" },
  { from: "Jashore", to: "Khulna" },
];

interface CorridorCardData {
  from: string;
  to: string;
  originId: string;
  destinationId: string;
  minFare: number;
  avgDurationLabel: string;
  tripCount: number;
  operatorsLabel: string;
}

function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m avg`;
}

export function PopularCorridors() {
  const [corridors, setCorridors] = useState<CorridorCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCorridors() {
      try {
        const locations = await fetchLocations({ type: "city" });
        const cityMap = new Map(
          locations.map((loc) => [loc.city.toLowerCase(), loc._id]),
        );

        const results = await Promise.all(
          CORRIDOR_TARGETS.map(async (target) => {
            const originId = cityMap.get(target.from.toLowerCase());
            const destinationId = cityMap.get(target.to.toLowerCase());
            if (!originId || !destinationId) return null;

            const trips: TripSummary[] = await searchTrips({
              origin: originId,
              destination: destinationId,
            });
            if (trips.length === 0) return null;

            const minFare = Math.min(...trips.map((t) => t.baseFare));
            const totalDurationMins = trips.reduce((sum, t) => {
              const mins = Math.max(
                0,
                Math.round(
                  (new Date(t.arrivalTime).getTime() -
                    new Date(t.departureTime).getTime()) /
                    60000,
                ),
              );
              return sum + mins;
            }, 0);
            const avgMins = Math.round(totalDurationMins / trips.length);
            const uniqueOperators = Array.from(
              new Set(trips.map((t) => t.company.name)),
            );

            return {
              from: target.from,
              to: target.to,
              originId,
              destinationId,
              minFare,
              avgDurationLabel: formatMinutes(avgMins),
              tripCount: trips.length,
              operatorsLabel: uniqueOperators.slice(0, 3).join(", "),
            } satisfies CorridorCardData;
          }),
        );

        if (active) {
          setCorridors(
            results.filter((item): item is CorridorCardData => item !== null),
          );
        }
      } catch {
        if (active) setCorridors([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCorridors();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-[8px] border border-border bg-card p-5"
          />
        ))}
      </div>
    );
  }

  if (corridors.length === 0) {
    return (
      <div className="mt-6 rounded-[8px] border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        No active intercity corridors available right now.
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {corridors.map((item) => {
        const routeHref = `/routes/${item.originId}/${item.destinationId}`;
        const bnRoute = `${getDistrictBangla(item.from)} → ${getDistrictBangla(item.to)}`;

        return (
          <Link
            key={`${item.from}-${item.to}`}
            href={routeHref}
            className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-[#173B63] dark:hover:border-[#93C5FD]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {item.from} → {item.to}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A7B4C6]">
                    {bnRoute}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-[#173B63] tabular-nums dark:text-[#93C5FD]">
                  From {formatBDT(item.minFare)}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-[#A7B4C6]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {item.avgDurationLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bus className="h-3.5 w-3.5" />
                  {item.tripCount} scheduled trips
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
              <span className="truncate text-[#64748B] dark:text-[#A7B4C6]">
                {item.operatorsLabel}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                <span>View Buses</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
