"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bus,
  ChevronDown,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { SearchForm } from "@/components/SearchForm";
import { searchTrips } from "@/lib/api";
import { getDistrictBangla } from "@/lib/districts";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
} from "@/lib/format";
import type { BusCategory, TripSummary } from "@/types/booking";

type TimeSlot = "morning" | "afternoon" | "night";

const BUS_TYPE_OPTIONS: Array<{ value: BusCategory; label: string }> = [
  { value: "ac", label: "AC Business" },
  { value: "ac_sleeper", label: "AC Sleeper" },
  { value: "non_ac", label: "Non-AC Chair Coach" },
];

const TIME_SLOTS: Array<{ value: TimeSlot; label: string; sub: string }> = [
  { value: "morning", label: "Morning", sub: "(06:00 AM – 12:00 PM)" },
  { value: "afternoon", label: "Afternoon", sub: "(12:00 PM – 06:00 PM)" },
  { value: "night", label: "Night", sub: "(06:00 PM – 06:00 AM)" },
];

const MORE_ROUTES = [
  { from: "Dhaka", to: "Bogura", fare: "৳ 550" },
  { from: "Dhaka", to: "Pabna", fare: "৳ 550" },
  { from: "Dhaka", to: "Barishal", fare: "৳ 500" },
  { from: "Chattogram", to: "Cox's Bazar", fare: "৳ 450" },
  { from: "Dhaka", to: "Cumilla", fare: "৳ 350" },
  { from: "Dhaka", to: "Mymensingh", fare: "৳ 380" },
];

function getDhakaHour(iso: string): number {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "numeric",
    hour12: false,
  }).format(new Date(iso));
  const h = Number.parseInt(formatted, 10);
  return Number.isNaN(h) ? 0 : h % 24;
}

function getTimeSlot(iso: string): TimeSlot {
  const hour = getDhakaHour(iso);
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "night";
}

function TripsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const origin = searchParams.get("origin") || "";
  const destination = searchParams.get("destination") || "";
  const originCity = searchParams.get("originCity") || "";
  const destinationCity = searchParams.get("destinationCity") || "";
  const journeyDate = searchParams.get("journeyDate") || "";
  const minSeats = searchParams.get("minSeats") || "";

  const [selectedCategories, setSelectedCategories] = useState<BusCategory[]>([]);
  const [maxFare, setMaxFare] = useState<number>(3000);
  const [departureSlots, setDepartureSlots] = useState<TimeSlot[]>([]);
  const [arrivalSlots, setArrivalSlots] = useState<TimeSlot[]>([]);
  const [selectedOperators, setSelectedOperators] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("departure_asc");
  const [visibleCount, setVisibleCount] = useState(6);

  const [serverTrips, setServerTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setVisibleCount(6);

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
        if (!active) return;
        setServerTrips(data);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message || "Failed to load trips from server.");
        setServerTrips([]);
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
        originCity &&
        trip.route.origin.city.toLowerCase() !== originCity.toLowerCase()
      ) {
        return false;
      }
      if (
        destinationCity &&
        trip.route.destination.city.toLowerCase() !== destinationCity.toLowerCase()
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
      if (
        arrivalSlots.length > 0 &&
        !arrivalSlots.includes(getTimeSlot(trip.arrivalTime))
      ) {
        return false;
      }
      return true;
    });
  }, [
    serverTrips,
    originCity,
    destinationCity,
    selectedCategories,
    selectedOperators,
    maxFare,
    departureSlots,
    arrivalSlots,
  ]);

  const visibleTrips = filteredTrips.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTrips.length;

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    maxFare < 3000 ||
    departureSlots.length > 0 ||
    arrivalSlots.length > 0 ||
    selectedOperators.length > 0;

  const toggleItem = <T extends string>(
    list: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    value: T,
  ) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setMaxFare(3000);
    setDepartureSlots([]);
    setArrivalSlots([]);
    setSelectedOperators([]);
    setSortBy("departure_asc");
  };

  return (
    <div>
      {/* Top Search Header */}
      <section className="border-b border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground sm:text-[32px] sm:leading-[40px]">
            Find Your Next Journey
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-on-surface-variant">
            Search intercity bus routes across 64 districts, compare verified
            operators, and book official counter fares.
          </p>

          <div className="mt-6">
            <SearchForm
              initialOrigin={origin || originCity}
              initialDestination={destination || destinationCity}
              initialDate={journeyDate}
              initialPassengers={minSeats || "1"}
              compact
            />
          </div>
        </div>
      </section>

      {/* Main Content: Filters + 2-Column Bus Result Cards */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Filters Sidebar */}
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
              {/* Bus Type */}
              <div>
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Bus Type
                </h3>
                <div className="space-y-2">
                  {BUS_TYPE_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(opt.value)}
                        onChange={() =>
                          toggleItem(selectedCategories, setSelectedCategories, opt.value)
                        }
                        className="h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Fare Range */}
              <div className="border-t border-border pt-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">Fare Range</span>
                  <span className="font-semibold text-primary tabular-nums">
                    Up to {formatBDT(maxFare)}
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

              {/* Departure Time */}
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Departure Time
                </h3>
                <div className="space-y-2">
                  {TIME_SLOTS.map((slot) => (
                    <label
                      key={slot.value}
                      className="flex cursor-pointer items-start gap-2 text-xs text-on-surface-variant hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={departureSlots.includes(slot.value)}
                        onChange={() =>
                          toggleItem(departureSlots, setDepartureSlots, slot.value)
                        }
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

              {/* Arrival Time */}
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Arrival Time
                </h3>
                <div className="space-y-2">
                  {TIME_SLOTS.map((slot) => (
                    <label
                      key={slot.value}
                      className="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant hover:text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={arrivalSlots.includes(slot.value)}
                        onChange={() =>
                          toggleItem(arrivalSlots, setArrivalSlots, slot.value)
                        }
                        className="h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                      />
                      <span>{slot.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Bus Operator */}
              <div className="border-t border-border pt-4">
                <h3 className="mb-2 text-xs font-semibold text-foreground">
                  Bus Operator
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
                          onChange={() =>
                            toggleItem(selectedOperators, setSelectedOperators, op)
                          }
                          className="h-3.5 w-3.5 rounded-[4px] border-border accent-primary"
                        />
                        <span>{op}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Available Intercity Routes
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  {loading
                    ? "Searching verified schedules..."
                    : `Showing ${visibleTrips.length} of ${filteredTrips.length} available trips`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Sort trips"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-[6px] border border-border bg-card px-3 text-xs font-semibold text-foreground outline-none focus:border-primary"
                >
                  <option value="departure_asc">Sort: Earliest Departure</option>
                  <option value="departure_desc">Sort: Latest Departure</option>
                  <option value="fare_asc">Sort: Lowest Fare</option>
                  <option value="fare_desc">Sort: Highest Fare</option>
                  <option value="duration_asc">Sort: Shortest Duration</option>
                </select>

                <span className="inline-flex h-9 items-center rounded-[4px] bg-secondary-container px-3 text-xs font-semibold text-on-secondary-container">
                  Official Counter Fares
                </span>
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
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  No matching trips found
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  No scheduled buses match your current search or filters. Try adjusting
                  the route, date, or filters.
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

            {/* 2-Column Bus Result Card Grid */}
            {visibleTrips.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                {visibleTrips.map((trip) => {
                  const originEn = trip.route.origin.city;
                  const destEn = trip.route.destination.city;
                  const routeBn = `${getDistrictBangla(originEn)} → ${getDistrictBangla(destEn)}`;

                  return (
                    <div
                      key={trip._id}
                      className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-primary"
                    >
                      <div>
                        {/* Route + Fare */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-semibold text-foreground">
                              {originEn} → {destEn}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {routeBn}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-bold text-primary tabular-nums">
                            From {formatBDT(trip.baseFare)}
                          </span>
                        </div>

                        {/* Bus Info & Coach Type */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-[4px] bg-muted px-2 py-0.5 font-medium text-on-surface-variant">
                            {formatBusCategory(trip.busCategory)}
                          </span>
                          <span className="text-on-surface-variant">
                            {trip.bus.name} ({trip.bus.busNumber})
                          </span>
                          {trip.company.isVerified && (
                            <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 text-[11px] font-semibold text-on-success-container">
                              <ShieldCheck className="h-3 w-3" />
                              Verified
                            </span>
                          )}
                        </div>

                        {/* Times, Duration & Seats */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                            {formatDhakaTime(trip.departureTime)} –{" "}
                            {formatDhakaTime(trip.arrivalTime)} (
                            {formatDuration(trip.departureTime, trip.arrivalTime)})
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Bus className="h-3.5 w-3.5 text-muted-foreground" />
                            {trip.availableSeats}/{trip.totalSeats} seats ·{" "}
                            {formatDhakaDate(trip.journeyDate)}
                          </span>
                        </div>
                      </div>

                      {/* Operator + View Buses */}
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                        <span className="truncate font-medium text-on-surface-variant">
                          {trip.company.name}
                        </span>
                        <Link
                          href={`/buses/${trip._id}`}
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-secondary hover:underline"
                        >
                          <span>View Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[6px] border border-border bg-card px-6 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <span>Load More</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Explore More Routes */}
      <section className="border-t border-border bg-card py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-lg font-bold text-foreground">
            Explore More Routes
          </h2>
          <p className="mt-1 text-xs text-on-surface-variant">
            Quickly jump to additional intercity corridors across Bangladesh.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MORE_ROUTES.map((item) => (
              <button
                key={`${item.from}-${item.to}`}
                type="button"
                onClick={() =>
                  router.push(
                    `/trips?originCity=${encodeURIComponent(item.from)}&destinationCity=${encodeURIComponent(item.to)}`,
                  )
                }
                className="flex items-center justify-between rounded-[6px] border border-border bg-background px-4 py-3 text-left text-xs transition-colors hover:border-primary"
              >
                <span className="font-semibold text-foreground">
                  {item.from} → {item.to}
                </span>
                <span className="font-medium text-muted-foreground tabular-nums">
                  From {item.fare}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function TripsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading trips...
        </div>
      }
    >
      <TripsContent />
    </Suspense>
  );
}
