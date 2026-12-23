"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Bus, Pencil, ShieldCheck } from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { fetchLocations, searchTrips } from "@/lib/api";
import { getDistrictBangla } from "@/lib/districts";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { BusCategory, LocationItem, TripSummary } from "@/types/booking";

type TimeSlot = "morning" | "afternoon" | "night";

const COACH_TYPES: Array<{ value: BusCategory; label: string }> = [
  { value: "ac", label: "AC Business" },
  { value: "ac_sleeper", label: "AC Sleeper" },
  { value: "non_ac", label: "Non-AC Chair Coach" },
];

const DEPARTURE_WINDOWS: Array<{ value: TimeSlot; label: string; sub: string }> = [
  { value: "morning", label: "Morning", sub: "(06:00 AM – 11:59 AM)" },
  { value: "afternoon", label: "Afternoon", sub: "(12:00 PM – 05:59 PM)" },
  { value: "night", label: "Night", sub: "(06:00 PM – 11:59 PM)" },
];

function getTimeSlot(iso: string): TimeSlot {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "numeric",
    hour12: false,
  }).format(new Date(iso));
  const hour = (Number.parseInt(formatted, 10) || 0) % 24;
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "night";
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const origin = searchParams.get("origin") || "";
  const destination = searchParams.get("destination") || "";
  const originCityParam = searchParams.get("originCity") || "";
  const destinationCityParam = searchParams.get("destinationCity") || "";
  const journeyDate = searchParams.get("journeyDate") || "";
  const minSeats = searchParams.get("minSeats") || "1";

  const [showModifySearch, setShowModifySearch] = useState(false);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<BusCategory[]>([]);
  const [departureSlots, setDepartureSlots] = useState<TimeSlot[]>([]);
  const [selectedOperators, setSelectedOperators] = useState<string[]>([]);
  const [maxFare, setMaxFare] = useState<number>(3000);
  const [sortBy, setSortBy] = useState("departure_asc");

  const [serverTrips, setServerTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLocations()
      .then((data) => setLocations(data))
      .catch(() => setLocations([]));
  }, []);

  useEffect(() => {
    setShowModifySearch(false);
    let active = true;
    setLoading(true);
    setError(null);

    searchTrips({
      origin,
      destination,
      journeyDate,
      minSeats,
      busCategory:
        selectedCategories.length === 1 ? selectedCategories[0] : undefined,
      maxFare: maxFare < 3000 ? String(maxFare) : undefined,
      sortBy,
    })
      .then((data) => {
        if (active) setServerTrips(data);
      })
      .catch((err: Error) => {
        if (active) {
          setError(err.message || "Failed to load matching buses.");
          setServerTrips([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [origin, destination, journeyDate, minSeats, selectedCategories, maxFare, sortBy]);

  const operatorOptions = useMemo(() => {
    const names = new Set<string>();
    for (const trip of serverTrips) {
      names.add(trip.company.name);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [serverTrips]);

  const filteredTrips = useMemo(() => {
    return serverTrips.filter((trip) => {
      if (
        originCityParam &&
        trip.route.origin.city.toLowerCase() !== originCityParam.toLowerCase()
      ) {
        return false;
      }
      if (
        destinationCityParam &&
        trip.route.destination.city.toLowerCase() !== destinationCityParam.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(trip.busCategory)
      ) {
        return false;
      }
      if (
        selectedOperators.length > 0 &&
        !selectedOperators.includes(trip.company.name)
      ) {
        return false;
      }
      if (trip.baseFare > maxFare) {
        return false;
      }
      if (
        departureSlots.length > 0 &&
        !departureSlots.includes(getTimeSlot(trip.departureTime))
      ) {
        return false;
      }
      return true;
    });
  }, [
    serverTrips,
    originCityParam,
    destinationCityParam,
    selectedCategories,
    selectedOperators,
    maxFare,
    departureSlots,
  ]);

  const originDisplay =
    originCityParam ||
    locations.find((l) => l._id === origin)?.city ||
    filteredTrips[0]?.route.origin.city ||
    "All Departure Cities";
  const destDisplay =
    destinationCityParam ||
    locations.find((l) => l._id === destination)?.city ||
    filteredTrips[0]?.route.destination.city ||
    "All Destinations";

  const hasBothCities =
    originDisplay !== "All Departure Cities" &&
    destDisplay !== "All Destinations";
  const routeBnDisplay = hasBothCities
    ? `(${getDistrictBangla(originDisplay)} → ${getDistrictBangla(destDisplay)})`
    : null;

  const passengerNum = Math.max(1, Number.parseInt(minSeats || "1", 10) || 1);
  const hasActiveFilters =
    selectedCategories.length > 0 ||
    departureSlots.length > 0 ||
    selectedOperators.length > 0 ||
    maxFare < 3000;

  const toggleItem = <T extends string>(
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    value: T,
  ) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setDepartureSlots([]);
    setSelectedOperators([]);
    setMaxFare(3000);
    setSortBy("departure_asc");
  };

  return (
    <div>
      {/* Top Route Summary Bar */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="text-lg font-bold text-foreground sm:text-xl">
                {originDisplay} → {destDisplay}
              </h1>
              {routeBnDisplay && (
                <span className="text-xs text-muted-foreground">{routeBnDisplay}</span>
              )}
            </div>
            <span className="hidden h-4 w-px bg-border sm:inline-block" />
            <span className="text-xs font-medium text-on-surface-variant sm:text-sm">
              {journeyDate ? formatDhakaDate(journeyDate) : "All Dates"} ·{" "}
              {passengerNum} {passengerNum === 1 ? "Passenger" : "Passengers"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowModifySearch((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{showModifySearch ? "Close Search" : "Modify Search"}</span>
          </button>
        </div>

        {showModifySearch && (
          <div className="border-t border-border bg-background/60 py-4">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <SearchForm
                initialOrigin={origin || originCityParam}
                initialDestination={destination || destinationCityParam}
                initialDate={journeyDate}
                initialPassengers={String(passengerNum)}
                compact
              />
            </div>
          </div>
        )}
      </section>

      {/* Main Content: Sidebar Filters + Stacked Coach Cards */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Filters Sidebar */}
          <aside className="rounded-[8px] border border-border bg-card p-5 lg:col-span-3 lg:self-start">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-bold text-foreground">Filters</h2>
              <button
                type="button"
                onClick={handleResetFilters}
                className={`text-xs font-semibold transition-colors ${
                  hasActiveFilters
                    ? "text-primary hover:underline"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Reset All
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {/* Coach Type */}
              <div>
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Coach Type
                </h3>
                <div className="space-y-2">
                  {COACH_TYPES.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(opt.value)}
                        onChange={() => toggleItem(setSelectedCategories, opt.value)}
                        className="h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Departure Window */}
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Departure Window
                </h3>
                <div className="space-y-2">
                  {DEPARTURE_WINDOWS.map((slot) => (
                    <label
                      key={slot.value}
                      className="flex cursor-pointer items-start gap-2 text-xs text-on-surface-variant hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={departureSlots.includes(slot.value)}
                        onChange={() => toggleItem(setDepartureSlots, slot.value)}
                        className="mt-0.5 h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                      />
                      <span>
                        {slot.label}{" "}
                        <span className="text-[11px] text-muted-foreground">
                          {slot.sub}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Operators */}
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Operators
                </h3>
                {operatorOptions.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No operators in current results
                  </p>
                ) : (
                  <div className="space-y-2">
                    {operatorOptions.map((op) => (
                      <label
                        key={op}
                        className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant hover:text-foreground"
                      >
                        <input
                          type="checkbox"
                          checked={selectedOperators.includes(op)}
                          onChange={() => toggleItem(setSelectedOperators, op)}
                          className="h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                        />
                        <span>{op}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Maximum Fare */}
              <div className="border-t border-border pt-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">Maximum Fare</span>
                  <span className="font-bold text-primary tabular-nums">
                    {formatBDT(maxFare)}
                  </span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={3000}
                  step={50}
                  value={maxFare}
                  onChange={(e) => setMaxFare(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tabular-nums">
                  <span>৳ 300</span>
                  <span>৳ 3,000</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Bus Results */}
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-on-surface-variant sm:text-sm">
                {loading
                  ? "Searching available coaches..."
                  : `Showing ${filteredTrips.length} available coach${
                      filteredTrips.length === 1 ? "" : "es"
                    }${journeyDate ? ` for ${formatDhakaDate(journeyDate)}` : ""}`}
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort by:</span>
                <select
                  aria-label="Sort coaches"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-[6px] border border-border bg-card px-3 text-xs font-semibold text-foreground outline-none focus:border-primary"
                >
                  <option value="departure_asc">Earliest Departure</option>
                  <option value="departure_desc">Latest Departure</option>
                  <option value="fare_asc">Lowest Fare</option>
                  <option value="fare_desc">Highest Fare</option>
                  <option value="duration_asc">Shortest Duration</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-[8px] border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            {!loading && !error && filteredTrips.length === 0 && (
              <div className="mt-5 rounded-[8px] border border-border bg-card p-10 text-center">
                <Bus className="mx-auto h-10 w-10 text-muted-foreground" />
                <h2 className="mt-3 text-base font-semibold text-foreground">
                  No matching coaches found
                </h2>
                <p className="mt-1 text-sm text-on-surface-variant">
                  No scheduled buses match your search criteria. Try adjusting the
                  date, route, or filters.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex h-9 items-center rounded-[6px] border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            )}

            {/* Stacked Horizontal Bus Cards */}
            <div className="mt-4 space-y-4">
              {filteredTrips.map((trip) => {
                const isSleeper = trip.busCategory === "ac_sleeper";
                const boardingName =
                  trip.boardingPoints[0]?.location?.name || trip.route.origin.city;
                const droppingName =
                  trip.droppingPoints[0]?.location?.name ||
                  trip.route.destination.city;
                const stopsCount = 0;

                return (
                  <div
                    key={trip._id}
                    className="rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-primary"
                  >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                      {/* Operator & Coach Info */}
                      <div className="md:col-span-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-foreground">
                            {trip.company.name}
                          </h3>
                          <span
                            className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                              trip.busCategory === "non_ac"
                                ? "bg-muted text-on-surface-variant"
                                : "bg-secondary-container text-on-secondary-container"
                            }`}
                          >
                            {formatBusCategory(trip.busCategory)}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {trip.company.isVerified && (
                            <span className="inline-flex items-center gap-1 rounded-[4px] bg-tertiary-container px-2 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                              <ShieldCheck className="h-3 w-3" />
                              Verified
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {trip.bus.name} · Coach #{trip.bus.busNumber}
                          </span>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="grid grid-cols-3 items-center gap-2 md:col-span-5">
                        <div>
                          <div className="text-base font-bold text-foreground tabular-nums">
                            {formatDhakaTime(trip.departureTime)}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {boardingName}
                          </div>
                        </div>

                        <div className="flex flex-col items-center text-center">
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {formatDuration(trip.departureTime, trip.arrivalTime)}
                          </span>
                          <div className="my-1 flex w-full items-center">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            <span className="mx-1 h-px flex-1 border-b border-dashed border-border" />
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                          </div>
                          <span className="text-[11px] font-medium text-on-surface-variant">
                            {stopsCount === 0 ? "Direct" : `${stopsCount} Stop`}
                          </span>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-bold text-foreground tabular-nums">
                            {formatDhakaTime(trip.arrivalTime)}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {droppingName}
                          </div>
                        </div>
                      </div>

                      {/* Price & Availability */}
                      <div className="flex items-center justify-between md:col-span-3 md:flex-col md:items-end md:justify-center">
                        <div className="text-xl font-bold text-foreground tabular-nums">
                          {formatBDT(trip.baseFare)}
                        </div>
                        <span
                          className={`mt-1 inline-block rounded-[4px] px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                            trip.availableSeats <= 10
                              ? "bg-tertiary-container text-on-tertiary-container"
                              : "bg-secondary-container text-on-secondary-container"
                          }`}
                        >
                          {trip.availableSeats}{" "}
                          {isSleeper ? "Berths Left" : "Seats Left"}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Amenities & Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
                      <span className="text-xs text-muted-foreground">
                        {trip.bus.amenities.length > 0
                          ? trip.bus.amenities.join(" · ")
                          : `${trip.route.origin.city} to ${trip.route.destination.city}`}
                      </span>

                      <div className="flex items-center gap-2.5">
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
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading search results...
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
