"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeftRight, Calendar, CircleDot, MapPin, Search, Users } from "lucide-react";
import { fetchLocations } from "@/lib/api";
import type { LocationItem } from "@/types/booking";
import { Button } from "@/components/ui/button";

interface SearchFormProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  initialPassengers?: string;
  compact?: boolean;
}

export function SearchForm({
  initialOrigin = "",
  initialDestination = "",
  initialDate = "",
  initialPassengers = "1",
  compact = false,
}: SearchFormProps) {
  const router = useRouter();
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [journeyDate, setJourneyDate] = useState(initialDate);
  const [passengers, setPassengers] = useState(initialPassengers);

  useEffect(() => {
    fetchLocations()
      .then((data) => setLocations(data))
      .catch(() => setLocations([]));
  }, []);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (origin) qs.set("origin", origin);
    if (destination) qs.set("destination", destination);
    if (journeyDate) qs.set("journeyDate", journeyDate);
    if (passengers) qs.set("minSeats", passengers);
    router.push(`/trips?${qs.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-[8px] border border-border bg-card shadow-sm ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      {!compact && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">Find Your Bus</h2>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-tertiary-container px-2.5 py-1 text-[11px] font-semibold text-on-tertiary-container">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            64 Districts
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_1fr_1fr_auto] md:items-end">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#475569] dark:text-[#A7B4C6]">
            From
          </label>
          <div className="relative">
            <CircleDot className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="h-10 w-full rounded-[6px] border border-border bg-card pr-3 pl-9 text-sm text-foreground outline-none focus:border-[#173B63] focus:ring-2 focus:ring-[#173B63]/20 dark:focus:border-[#93C5FD]"
            >
              <option value="">All Departure Cities</option>
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>
                  {loc.city} — {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap cities"
            className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-border bg-background text-[#475569] transition-colors hover:bg-muted hover:text-[#173B63] dark:text-[#A7B4C6]"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#475569] dark:text-[#A7B4C6]">
            To
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#B45309] dark:text-[#F4B740]" />
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="h-10 w-full rounded-[6px] border border-border bg-card pr-3 pl-9 text-sm text-foreground outline-none focus:border-[#173B63] focus:ring-2 focus:ring-[#173B63]/20 dark:focus:border-[#93C5FD]"
            >
              <option value="">All Destinations</option>
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>
                  {loc.city} — {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#475569] dark:text-[#A7B4C6]">
            Journey Date
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
            <input
              type="date"
              value={journeyDate}
              onChange={(e) => setJourneyDate(e.target.value)}
              className="h-10 w-full rounded-[6px] border border-border bg-card pr-2.5 pl-9 text-sm text-foreground tabular-nums outline-none focus:border-[#173B63] focus:ring-2 focus:ring-[#173B63]/20 dark:focus:border-[#93C5FD]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#475569] dark:text-[#A7B4C6]">
            Passengers
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
            <select
              value={passengers}
              onChange={(e) => setPassengers(e.target.value)}
              className="h-10 w-full rounded-[6px] border border-border bg-card pr-2.5 pl-9 text-sm text-foreground outline-none focus:border-[#173B63] focus:ring-2 focus:ring-[#173B63]/20 dark:focus:border-[#93C5FD]"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={String(n)}>
                  {n} {n === 1 ? "Passenger" : "Passengers"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Button
            type="submit"
            className="h-10 w-full rounded-[6px] bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Search className="h-4 w-4" />
            <span>Search Buses</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
