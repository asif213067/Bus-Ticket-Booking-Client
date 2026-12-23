"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  CircleDot,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { fetchLocations } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";
import type { LocationItem } from "@/types/booking";
import { Button } from "@/components/ui/button";

interface DistrictOption {
  value: string;
  label: string;
  searchText: string;
}

interface DistrictComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: DistrictOption[];
  placeholder: string;
  allLabel: string;
  icon: React.ReactNode;
  compact: boolean;
}

function DistrictCombobox({
  value,
  onChange,
  options,
  placeholder,
  allLabel,
  icon,
  compact,
}: DistrictComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.searchText.includes(q));
  }, [options, query]);

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label || placeholder;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex h-10 w-full items-center justify-between rounded-[6px] border border-border bg-card text-left outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 ${
          compact ? "pr-3 pl-9 text-sm" : "pr-2.5 pl-8 text-[13px]"
        }`}
      >
        <span
          className={`pointer-events-none absolute top-3 ${
            compact ? "left-3" : "left-2.5"
          }`}
        >
          {icon}
        </span>
        <span
          className={`truncate ${
            value ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {selectedLabel}
        </span>
        <ChevronDown className="ml-1.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-50 mt-1 rounded-[6px] border border-border bg-card shadow-sm">
          <div className="border-b border-border p-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Search district..."
              className="h-8 w-full rounded-[4px] border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>

          <ul className="max-h-56 overflow-y-auto py-1 text-sm">
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className={`flex w-full items-center px-3 py-1.5 text-left text-xs transition-colors hover:bg-muted ${
                  !value ? "font-semibold text-primary" : "text-muted-foreground"
                }`}
              >
                {allLabel}
              </button>
            </li>
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                No matching district
              </li>
            ) : (
              filtered.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center px-3 py-1.5 text-left text-xs transition-colors hover:bg-muted ${
                      value === opt.value
                        ? "bg-muted/70 font-semibold text-primary"
                        : "text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

interface SearchFormProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  initialPassengers?: string;
  compact?: boolean;
}

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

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
  const [passengers, setPassengers] = useState(initialPassengers || "1");

  useEffect(() => {
    fetchLocations()
      .then((data) => setLocations(data))
      .catch(() => setLocations([]));
  }, []);

  const districtOptions = useMemo<DistrictOption[]>(() => {
    const cityToLocation = new Map<string, LocationItem>();
    for (const loc of locations) {
      const key = loc.city.trim().toLowerCase();
      if (!cityToLocation.has(key)) {
        cityToLocation.set(key, loc);
      }
    }

    const usedIds = new Set<string>();
    const options: DistrictOption[] = BANGLADESH_DISTRICTS.map((district) => {
      const matched = cityToLocation.get(district.toLowerCase());
      if (matched) {
        usedIds.add(matched._id);
        return {
          value: matched._id,
          label: district,
          searchText: `${district} ${matched.name}`.toLowerCase(),
        };
      }
      return {
        value: district,
        label: district,
        searchText: district.toLowerCase(),
      };
    });

    for (const loc of locations) {
      if (!usedIds.has(loc._id)) {
        options.push({
          value: loc._id,
          label: `${loc.city} — ${loc.name}`,
          searchText: `${loc.city} ${loc.name}`.toLowerCase(),
        });
      }
    }

    return options;
  }, [locations]);

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handlePassengerChange = (raw: string) => {
    if (raw === "") {
      setPassengers("");
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      setPassengers(String(Math.max(1, parsed)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (origin) {
      if (OBJECT_ID_REGEX.test(origin)) qs.set("origin", origin);
      else qs.set("originCity", origin);
    }
    if (destination) {
      if (OBJECT_ID_REGEX.test(destination)) qs.set("destination", destination);
      else qs.set("destinationCity", destination);
    }
    if (journeyDate) qs.set("journeyDate", journeyDate);
    const count = Math.max(1, Number.parseInt(passengers || "1", 10) || 1);
    qs.set("minSeats", String(count));
    router.push(`/search?${qs.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-[8px] border border-border bg-card shadow-sm ${
        compact ? "p-4" : "p-4 sm:p-5"
      }`}
    >
      {!compact && (
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">Find Your Bus</h2>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-tertiary-container px-2.5 py-1 text-[11px] font-semibold text-on-tertiary-container">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            64 Districts
          </span>
        </div>
      )}

      <div
        className={`grid grid-cols-1 md:items-end ${
          compact
            ? "gap-3 md:grid-cols-[1fr_auto_1fr_1fr_1fr_auto]"
            : "gap-2.5 md:grid-cols-[minmax(0,1.35fr)_auto_minmax(0,1.35fr)_minmax(0,1.1fr)_minmax(0,0.85fr)_auto]"
        }`}
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-on-surface-variant">
            From
          </label>
          <DistrictCombobox
            value={origin}
            onChange={setOrigin}
            options={districtOptions}
            placeholder="Departure city"
            allLabel="All Departure Cities"
            compact={compact}
            icon={<CircleDot className="h-4 w-4 text-secondary" />}
          />
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap cities"
            className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-border bg-background text-on-surface-variant transition-colors hover:bg-muted hover:text-primary"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-on-surface-variant">
            To
          </label>
          <DistrictCombobox
            value={destination}
            onChange={setDestination}
            options={districtOptions}
            placeholder="Destination city"
            allLabel="All Destinations"
            compact={compact}
            icon={<MapPin className="h-4 w-4 text-accent" />}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-on-surface-variant">
            Journey Date
          </label>
          <div className="relative">
            <Calendar
              className={`pointer-events-none absolute top-3 h-4 w-4 text-muted-foreground ${
                compact ? "left-3" : "left-2.5"
              }`}
            />
            <input
              type="date"
              value={journeyDate}
              onChange={(e) => setJourneyDate(e.target.value)}
              className={`h-10 w-full rounded-[6px] border border-border bg-card text-foreground tabular-nums outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                compact ? "pr-2.5 pl-9 text-sm" : "pr-2 pl-8 text-[13px]"
              }`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-on-surface-variant">
            Passengers
          </label>
          <div className="relative">
            <Users
              className={`pointer-events-none absolute top-3 h-4 w-4 text-muted-foreground ${
                compact ? "left-3" : "left-2.5"
              }`}
            />
            <input
              type="number"
              min={1}
              step={1}
              value={passengers}
              onChange={(e) => handlePassengerChange(e.target.value)}
              onBlur={() => {
                if (!passengers || Number.parseInt(passengers, 10) < 1) {
                  setPassengers("1");
                }
              }}
              aria-label="Passengers"
              className={`h-10 w-full rounded-[6px] border border-border bg-card text-foreground tabular-nums outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                compact ? "pr-2.5 pl-9 text-sm" : "pr-2 pl-8 text-[13px]"
              }`}
            />
          </div>
        </div>

        <div>
          <Button
            type="submit"
            className={`h-10 w-full rounded-[6px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90 ${
              compact ? "px-5 text-sm" : "px-4 text-[13px]"
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Search Buses</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
