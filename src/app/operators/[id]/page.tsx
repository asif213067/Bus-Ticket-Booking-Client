"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Bus,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Route as RouteIcon,
  ShieldCheck,
} from "lucide-react";
import { fetchPublicCompanyById } from "@/lib/api";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { PublicCompanyDetail } from "@/types/booking";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function CompanyDetailsContent() {
  const params = useParams<{ id: string }>();
  const companyIdOrSlug = params.id || "";

  const [company, setCompany] = useState<PublicCompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!companyIdOrSlug) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchPublicCompanyById(companyIdOrSlug)
      .then((data) => {
        if (active) setCompany(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || "Failed to load company details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [companyIdOrSlug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
        Loading operator profile...
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-[8px] border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error || "Bus operator not found."}
        </div>
        <Link
          href="/operators"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Bus Operators
        </Link>
      </div>
    );
  }

  const cleanDescription =
    company.description?.replace(/^\[Demo Seed\]\s*/i, "") ||
    "Verified intercity bus operator serving Bangladesh highway corridors.";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/operators"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Bus Operators</span>
        </Link>

        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline sm:text-sm"
        >
          <span>Explore All Routes</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Company Overview Header */}
      <section className="mt-4 rounded-[8px] border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            {company.logo ? (
              <img
                src={company.logo}
                alt={company.name}
                className="h-14 w-14 shrink-0 rounded-[8px] border border-border object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[8px] bg-primary text-lg font-bold text-primary-foreground">
                {getInitials(company.name)}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground">
                  {company.name}
                </h1>
                {company.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2.5 py-0.5 text-xs font-semibold text-on-success-container">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Operator
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-on-surface-variant">
                {cleanDescription}
              </p>

              {company.coachTypes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {company.coachTypes.map((ct) => (
                    <span
                      key={ct}
                      className="rounded-[4px] bg-secondary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-secondary-container"
                    >
                      {ct}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Active Fleet
            </div>
            <div className="mt-1 text-lg font-bold text-foreground tabular-nums">
              {company.fleet.totalBuses} Coach
              {company.fleet.totalBuses === 1 ? "" : "es"}
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Service Routes
            </div>
            <div className="mt-1 text-lg font-bold text-foreground tabular-nums">
              {company.routes.length} Route
              {company.routes.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-surface-low p-3.5 dark:bg-surface-elevated">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase">
              Scheduled Departures
            </div>
            <div className="mt-1 text-lg font-bold text-foreground tabular-nums">
              {company.activeTripCount} Upcoming Trip
              {company.activeTripCount === 1 ? "" : "s"}
            </div>
          </div>
        </div>
      </section>

      {/* Contact, Office & Coverage */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-[8px] border border-border bg-card p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <Building2 className="h-4 w-4 text-primary" />
            <span>Office, Counters & Contact</span>
          </h2>

          <ul className="mt-4 space-y-3 text-sm text-on-surface-variant">
            {company.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <span className="font-semibold text-foreground">Head Office: </span>
                  <span>{company.address}</span>
                </div>
              </li>
            )}
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{company.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>{company.email}</span>
            </li>
            {company.website && (
              <li className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {company.website}
                </a>
              </li>
            )}
          </ul>

          {company.counters && company.counters.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                Ticket Counters
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                {company.counters.map((counter) => (
                  <li key={counter} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                    <span>{counter}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {company.coverageCities.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase">
                District Coverage
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {company.coverageCities.map((city) => (
                  <span
                    key={city}
                    className="rounded-[4px] border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground dark:bg-surface-elevated"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Service Routes */}
        <div className="rounded-[8px] border border-border bg-card p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <RouteIcon className="h-4 w-4 text-secondary" />
            <span>Service Routes</span>
          </h2>

          {company.routes.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No active routes listed for this operator yet.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {company.routes.map((route) => (
                <Link
                  key={route._id}
                  href={`/routes/${route.origin._id}/${route.destination._id}`}
                  className="flex flex-col justify-between rounded-[6px] border border-border bg-surface-low p-4 transition-colors hover:border-primary dark:bg-surface-elevated"
                >
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {route.origin.city} → {route.destination.city}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {route.name}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-on-surface-variant">
                    <span>
                      {route.distanceKm ? `${route.distanceKm} km` : "Intercity"}
                      {route.estimatedDurationMinutes
                        ? ` · ${Math.floor(route.estimatedDurationMinutes / 60)}h ${route.estimatedDurationMinutes % 60}m`
                        : ""}
                    </span>
                    <span className="font-semibold text-secondary">
                      View Route →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Fleet Information */}
      <section className="mt-6 rounded-[8px] border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <Bus className="h-4 w-4 text-primary" />
          <span>Fleet & Coaches ({company.fleet.totalBuses})</span>
        </h2>

        {company.fleet.buses.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No active coaches registered in this fleet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {company.fleet.buses.map((bus) => (
              <div
                key={bus._id}
                className="rounded-[6px] border border-border bg-surface-low p-4 dark:bg-surface-elevated"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      {bus.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {bus.busNumber}
                    </p>
                  </div>
                  <span className="rounded-[4px] bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                    {formatBusCategory(bus.category)}
                  </span>
                </div>

                <div className="mt-2.5 text-xs text-on-surface-variant">
                  {bus.seatLayoutName || formatBusCategory(bus.category)} ·{" "}
                  {bus.totalSeats} Seats
                </div>

                {bus.amenities.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {bus.amenities.map((a) => (
                      <span
                        key={a}
                        className="rounded-[4px] border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Scheduled Trips */}
      <section className="mt-6">
        <h2 className="text-lg font-bold text-foreground">
          Upcoming Scheduled Trips
        </h2>

        {company.upcomingTrips.length === 0 ? (
          <div className="mt-3 rounded-[8px] border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No upcoming scheduled trips available right now.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {company.upcomingTrips.map((trip) => (
              <div
                key={trip._id}
                className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-primary"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {trip.route.origin.city} → {trip.route.destination.city}
                        </h3>
                        {company.isVerified && (
                          <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 text-[10px] font-semibold text-on-success-container">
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

export default function CompanyDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading operator profile...
        </div>
      }
    >
      <CompanyDetailsContent />
    </Suspense>
  );
}
