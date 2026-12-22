"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Bus, Clock, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { searchTrips } from "@/lib/api";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { TripSummary } from "@/types/booking";

function TripsContent() {
  const searchParams = useSearchParams();
  const origin = searchParams.get("origin") || "";
  const destination = searchParams.get("destination") || "";
  const journeyDate = searchParams.get("journeyDate") || "";
  const minSeats = searchParams.get("minSeats") || "";

  const [busCategory, setBusCategory] = useState("");
  const [maxFare, setMaxFare] = useState("");
  const [sortBy, setSortBy] = useState("departure_asc");

  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    searchTrips({
      origin,
      destination,
      journeyDate,
      minSeats,
      busCategory,
      maxFare,
      sortBy,
    })
      .then((data) => {
        if (active) setTrips(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || "Failed to load trips.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [origin, destination, journeyDate, minSeats, busCategory, maxFare, sortBy]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SearchForm
        initialOrigin={origin}
        initialDestination={destination}
        initialDate={journeyDate}
        initialPassengers={minSeats || "1"}
        compact
      />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Filters Sidebar */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3 lg:self-start">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <SlidersHorizontal className="h-4 w-4 text-teal-700" />
            <span>Filters &amp; Sort</span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase">
                Bus Category
              </label>
              <select
                value={busCategory}
                onChange={(e) => setBusCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
              >
                <option value="">All Categories</option>
                <option value="non_ac">Non-AC</option>
                <option value="ac">AC Coach</option>
                <option value="ac_sleeper">AC Sleeper</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase">
                Max Fare (BDT)
              </label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 1500"
                value={maxFare}
                onChange={(e) => setMaxFare(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
              >
                <option value="departure_asc">Earliest Departure</option>
                <option value="departure_desc">Latest Departure</option>
                <option value="fare_asc">Lowest Fare</option>
                <option value="fare_desc">Highest Fare</option>
                <option value="duration_asc">Shortest Duration</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Results List */}
        <div className="space-y-4 lg:col-span-9">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">
              {loading ? "Searching buses..." : `${trips.length} Trip(s) Found`}
            </h1>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {!loading && !error && trips.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <Bus className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="mt-3 text-base font-semibold text-slate-800">
                No matching trips found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing filters or selecting a different route or journey date.
              </p>
            </div>
          )}

          {trips.map((trip) => (
            <div
              key={trip._id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-600 sm:flex-row sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {trip.company.name}
                  </span>
                  {trip.company.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {formatBusCategory(trip.busCategory)}
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  {trip.bus.name} ({trip.bus.busNumber}) · {trip.route.origin.city} →{" "}
                  {trip.route.destination.city}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                  <div>
                    <span className="font-semibold text-slate-900">
                      {formatDhakaTime(trip.departureTime)}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-500">
                      ({formatDhakaDate(trip.journeyDate)})
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(trip.departureTime, trip.arrivalTime)}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatDhakaTime(trip.arrivalTime)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <div className="text-left sm:text-right">
                  <div className="text-xl font-bold text-teal-700">
                    {formatBDT(trip.baseFare)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {trip.availableSeats} / {trip.totalSeats} seats left
                  </div>
                </div>

                <Link
                  href={`/trips/${trip._id}`}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  View Seats
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TripsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
          Loading trips...
        </div>
      }
    >
      <TripsContent />
    </Suspense>
  );
}
