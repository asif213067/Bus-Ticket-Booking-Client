"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Bus, Clock, MapPin, ShieldCheck } from "lucide-react";
import { fetchLocations, searchTrips } from "@/lib/api";
import { getDistrictBangla } from "@/lib/districts";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { LocationItem, TripSummary } from "@/types/booking";

function RouteDetailsContent() {
  const params = useParams<{ origin: string; destination: string }>();
  const originId = params.origin || "";
  const destinationId = params.destination || "";

  const [originLoc, setOriginLoc] = useState<LocationItem | null>(null);
  const [destLoc, setDestLoc] = useState<LocationItem | null>(null);
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!originId || !destinationId) return;
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchLocations({ type: "city" }),
      searchTrips({ origin: originId, destination: destinationId }),
    ])
      .then(([locs, tripList]) => {
        if (!active) return;
        setOriginLoc(locs.find((l) => l._id === originId) || null);
        setDestLoc(locs.find((l) => l._id === destinationId) || null);
        setTrips(tripList);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || "Failed to load route details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [originId, destinationId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
        Loading route details and available buses...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-[8px] border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error}
        </div>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const originCity = originLoc?.city || trips[0]?.route.origin.city || "Origin";
  const destCity = destLoc?.city || trips[0]?.route.destination.city || "Destination";
  const bnRoute = `${getDistrictBangla(originCity)} → ${getDistrictBangla(destCity)}`;

  const minFare = trips.length > 0 ? Math.min(...trips.map((t) => t.baseFare)) : null;
  const uniqueOperators = Array.from(new Set(trips.map((t) => t.company.name)));
  const avgDurationMins =
    trips.length > 0
      ? Math.round(
          trips.reduce((sum, t) => {
            const mins = Math.max(
              0,
              Math.round(
                (new Date(t.arrivalTime).getTime() -
                  new Date(t.departureTime).getTime()) /
                  60000,
              ),
            );
            return sum + mins;
          }, 0) / trips.length,
        )
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline sm:text-sm"
        >
          <span>Explore All Routes on Book Tickets</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Route Summary Card */}
      <section className="mt-4 rounded-[8px] border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-secondary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-secondary-container">
              <MapPin className="h-3 w-3" />
              Intercity Route Details
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-[-0.25px] text-foreground sm:text-[30px]">
              {originCity} → {destCity}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{bnRoute}</p>
          </div>

          {minFare !== null && (
            <div className="text-left sm:text-right">
              <div className="text-xs text-muted-foreground">Starting Fare</div>
              <div className="text-2xl font-bold text-primary tabular-nums">
                From {formatBDT(minFare)}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Scheduled Trips
            </div>
            <div className="mt-1 text-base font-bold text-foreground tabular-nums">
              {trips.length} Active Trip{trips.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Avg. Journey Duration
            </div>
            <div className="mt-1 text-base font-bold text-foreground tabular-nums">
              {avgDurationMins !== null
                ? `${Math.floor(avgDurationMins / 60)}h ${avgDurationMins % 60}m`
                : "N/A"}
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Serving Operators
            </div>
            <div className="mt-1 truncate text-sm font-semibold text-foreground">
              {uniqueOperators.length > 0 ? uniqueOperators.join(", ") : "None"}
            </div>
          </div>
        </div>
      </section>

      {/* Associated Trips / Buses */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-foreground">
            Available Buses on This Route
          </h2>
          <Link
            href={`/search?origin=${originId}&destination=${destinationId}`}
            className="text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            Filter in Bus Search Results →
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="mt-4 rounded-[8px] border border-border bg-card p-10 text-center">
            <Bus className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-3 text-base font-semibold text-foreground">
              No active trips found for this route
            </h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Explore other active corridors on the Book Tickets page.
            </p>
            <Link
              href="/trips"
              className="mt-4 inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Browse Book Tickets
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {trips.map((trip) => (
              <div
                key={trip._id}
                className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-primary"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {trip.company.name}
                        </h3>
                        {trip.company.isVerified && (
                          <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 text-[11px] font-semibold text-on-success-container">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {trip.bus.name} ({trip.bus.busNumber}) ·{" "}
                        {formatBusCategory(trip.busCategory)}
                      </p>
                    </div>
                    <span className="shrink-0 text-base font-bold text-primary tabular-nums">
                      {formatBDT(trip.baseFare)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-on-surface-variant">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      {formatDhakaTime(trip.departureTime)} –{" "}
                      {formatDhakaTime(trip.arrivalTime)} (
                      {formatDuration(trip.departureTime, trip.arrivalTime)})
                    </span>
                    <span className="tabular-nums">
                      {formatDhakaDate(trip.journeyDate)} · {trip.availableSeats}/
                      {trip.totalSeats} seats left
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2.5 border-t border-border pt-3.5">
                  <Link
                    href={`/buses/${trip._id}`}
                    className="inline-flex h-9 items-center rounded-[6px] border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/trips/${trip._id}`}
                    className="inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    View Seats
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function RouteDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading route details...
        </div>
      }
    >
      <RouteDetailsContent />
    </Suspense>
  );
}
