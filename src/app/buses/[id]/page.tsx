"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  CheckCircle2,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react";
import { fetchTripById } from "@/lib/api";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { TripDetail } from "@/types/booking";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function BusDetailsContent() {
  const params = useParams<{ id: string }>();
  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    setLoading(true);
    setError(null);
    fetchTripById(params.id)
      .then((data) => setTrip(data))
      .catch((err: Error) => setError(err.message || "Failed to load bus details."))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
        Loading bus details...
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-[8px] border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error || "Bus trip not found."}
        </div>
        <Link
          href="/search"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bus search results
        </Link>
      </div>
    );
  }

  const originCity = trip.route.origin.city;
  const destCity = trip.route.destination.city;
  const boardingPoints =
    trip.boardingPoints.length > 0
      ? trip.boardingPoints
      : [{ location: trip.route.origin, time: trip.departureTime }];
  const droppingPoints =
    trip.droppingPoints.length > 0
      ? trip.droppingPoints
      : [{ location: trip.route.destination, time: trip.arrivalTime }];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Back Navigation */}
      <Link
        href={`/search?origin=${trip.route.origin._id}&destination=${trip.route.destination._id}&journeyDate=${trip.journeyDate}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>
          Back to {originCity} → {destCity} buses
        </span>
      </Link>

      {/* Top Operator & Coach Header Card */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] bg-tertiary-container text-sm font-bold text-on-tertiary-container">
            {getInitials(trip.company.name)}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-foreground sm:text-xl">
                {trip.company.name}
              </h1>
              <span className="rounded-[4px] bg-secondary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                {formatBusCategory(trip.busCategory)}
              </span>
              <span className="rounded-[4px] border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                Coach #{trip.bus.busNumber}
              </span>
            </div>
            <p className="mt-1 text-xs text-on-surface-variant sm:text-sm">
              {trip.bus.name} · {trip.bus.seatLayout?.name || formatBusCategory(trip.busCategory)}{" "}
              ({trip.totalSeats} Seats) · {formatDhakaDate(trip.journeyDate)}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs text-muted-foreground">Per Seat Fare</div>
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {formatBDT(trip.baseFare)}
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Journey Information */}
          <section className="rounded-[8px] border border-border bg-card p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Journey Information
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-[6px] border border-border bg-surface-low p-4 dark:bg-surface-elevated">
                <div className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Departure
                </div>
                <div className="mt-1 text-lg font-bold text-foreground tabular-nums">
                  {formatDhakaTime(trip.departureTime)}
                </div>
                <div className="mt-0.5 text-xs text-on-surface-variant">
                  {originCity} ({boardingPoints[0]?.location.name})
                </div>
              </div>

              <div className="rounded-[6px] border border-border bg-surface-low p-4 text-center dark:bg-surface-elevated">
                <div className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Duration &amp; Route
                </div>
                <div className="mt-1 text-lg font-bold text-secondary tabular-nums">
                  {formatDuration(trip.departureTime, trip.arrivalTime)}
                </div>
                <div className="mt-0.5 text-xs text-on-surface-variant">
                  {trip.route.name}
                </div>
              </div>

              <div className="rounded-[6px] border border-border bg-surface-low p-4 sm:text-right dark:bg-surface-elevated">
                <div className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Arrival
                </div>
                <div className="mt-1 text-lg font-bold text-foreground tabular-nums">
                  {formatDhakaTime(trip.arrivalTime)}
                </div>
                <div className="mt-0.5 text-xs text-on-surface-variant">
                  {destCity} ({droppingPoints[0]?.location.name})
                </div>
              </div>
            </div>
          </section>

          {/* Boarding & Dropping Points */}
          <section className="rounded-[8px] border border-border bg-card p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Navigation className="h-4 w-4 text-secondary" />
                  <span>Boarding Points ({originCity})</span>
                </h2>
                <ul className="mt-4 space-y-3.5">
                  {boardingPoints.map((bp, idx) => (
                    <li
                      key={`${bp.location._id}-${idx}`}
                      className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          {bp.location.name}
                        </div>
                        {bp.location.address && (
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {bp.location.address}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-foreground tabular-nums">
                        {formatDhakaTime(bp.time || trip.departureTime)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <MapPin className="h-4 w-4 text-accent" />
                  <span>Dropping Points ({destCity})</span>
                </h2>
                <ul className="mt-4 space-y-3.5">
                  {droppingPoints.map((dp, idx) => (
                    <li
                      key={`${dp.location._id}-${idx}`}
                      className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          {dp.location.name}
                        </div>
                        {dp.location.address && (
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {dp.location.address}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-foreground tabular-nums">
                        {formatDhakaTime(dp.time || trip.arrivalTime)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Onboard Facilities & Amenities */}
          <section className="rounded-[8px] border border-border bg-card p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Onboard Facilities &amp; Amenities
            </h2>

            {trip.bus.amenities.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Standard intercity seating and luggage compartment included.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {trip.bus.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-3 rounded-[6px] border border-border bg-surface-low p-3 dark:bg-surface-elevated"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-secondary-container text-secondary">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {amenity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Fare Details Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-[8px] border border-border bg-card p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">Fare Details</h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Ticket Fare</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatBDT(trip.baseFare)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Available Seats</span>
                <span className="inline-flex items-center gap-1 font-semibold text-secondary tabular-nums">
                  <Bus className="h-3.5 w-3.5" />
                  {trip.availableSeats} / {trip.totalSeats}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Operator Status</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {trip.company.isVerified ? "Verified" : "Active"}
                </span>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Total Fare</span>
                  <span className="text-xl font-bold text-foreground tabular-nums">
                    {formatBDT(trip.baseFare)}
                  </span>
                </div>
              </div>
            </div>

            <Link
              href={`/trips/${trip._id}`}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span>Select Seats</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BusDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading bus details...
        </div>
      }
    >
      <BusDetailsContent />
    </Suspense>
  );
}
