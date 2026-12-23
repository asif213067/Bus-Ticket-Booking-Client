"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowRight, Bus, CheckCircle2, ChevronDown, MapPin, Search } from "lucide-react";
import { fetchPublicCompanies } from "@/lib/api";
import type { PublicCoachType, PublicCompanySummary } from "@/types/booking";

const COACH_TYPES: PublicCoachType[] = [
  "AC",
  "Non-AC",
  "Sleeper",
  "Business Class",
];

const INITIAL_VISIBLE = 6;
const LOAD_MORE_STEP = 6;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function getBadgeStyle(index: number): string {
  const styles = [
    "bg-secondary-container text-on-secondary-container",
    "bg-primary text-primary-foreground",
    "bg-tertiary-container text-on-tertiary-container",
  ];
  return styles[index % styles.length] ?? styles[0];
}

function BusOperatorsContent() {
  const [operators, setOperators] = useState<PublicCompanySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCoachTypes, setSelectedCoachTypes] = useState<PublicCoachType[]>([
    ...COACH_TYPES,
  ]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchPublicCompanies()
      .then((data) => {
        if (active) setOperators(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || "Failed to load bus operators.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredOperators = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();

    return operators.filter((op) => {
      if (query) {
        const matchesText =
          op.name.toLowerCase().includes(query) ||
          (op.description || "").toLowerCase().includes(query) ||
          (op.address || "").toLowerCase().includes(query) ||
          op.coverageCities.some((city) => city.toLowerCase().includes(query));
        if (!matchesText) return false;
      }

      if (selectedCoachTypes.length === 0) {
        return false;
      }

      if (selectedCoachTypes.length < COACH_TYPES.length) {
        const hasMatch = op.coachTypes.some((ct) =>
          selectedCoachTypes.includes(ct),
        );
        if (!hasMatch) return false;
      }

      return true;
    });
  }, [operators, appliedSearch, selectedCoachTypes]);

  const visibleOperators = filteredOperators.slice(0, visibleCount);
  const hasMore = visibleCount < filteredOperators.length;

  const toggleCoachType = (type: PublicCoachType) => {
    setVisibleCount(INITIAL_VISIBLE);
    setSelectedCoachTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const resetAll = () => {
    setSearchInput("");
    setAppliedSearch("");
    setSelectedCoachTypes([...COACH_TYPES]);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setVisibleCount(INITIAL_VISIBLE);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header & Search Bar */}
      <section className="border-b border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground sm:text-[28px]">
            Explore Bus Operators
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-on-surface-variant">
            Discover verified intercity bus operators across Bangladesh, compare
            coach classes, and check route coverage.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 flex flex-col gap-3 rounded-[8px] border border-border bg-background p-3 sm:flex-row sm:items-center dark:bg-surface-elevated"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (!e.target.value.trim()) {
                    setAppliedSearch("");
                  }
                }}
                placeholder="Search bus operators by company name (e.g., Green Line, Hanif, Desh Travels)..."
                className="h-10 w-full rounded-[6px] border border-border bg-card pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[6px] bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Search className="h-4 w-4" />
              <span>Search Operators</span>
            </button>
          </form>
        </div>
      </section>

      {/* Main Content: Sidebar + Operator Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar — Coach Type Filter Only */}
          <aside className="lg:col-span-3">
            <div className="rounded-[8px] border border-border bg-card p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-bold text-foreground">Filters</h2>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Reset All
                </button>
              </div>

              <div className="pt-4">
                <h3 className="text-xs font-bold tracking-wide text-foreground">
                  Coach Type
                </h3>
                <div className="mt-3 space-y-2.5">
                  {COACH_TYPES.map((type) => {
                    const checked = selectedCoachTypes.includes(type);
                    return (
                      <label
                        key={type}
                        className="flex cursor-pointer items-center gap-2.5 text-sm text-on-surface-variant select-none hover:text-foreground"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCoachType(type)}
                          className="h-4 w-4 rounded border-border accent-primary"
                        />
                        <span>{type}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* Operator Grid */}
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Trusted Bus Operators
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  {loading
                    ? "Loading operators..."
                    : `Showing ${visibleOperators.length} of ${filteredOperators.length} verified operators`}
                </p>
              </div>
              <span className="inline-flex items-center rounded-[4px] bg-secondary-container px-2.5 py-1 text-[11px] font-semibold text-on-secondary-container">
                Official Counter Partners
              </span>
            </div>

            {error && (
              <div className="mt-4 rounded-[8px] border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            {loading ? (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-64 animate-pulse rounded-[8px] border border-border bg-card p-5"
                  />
                ))}
              </div>
            ) : filteredOperators.length === 0 ? (
              <div className="mt-5 rounded-[8px] border border-border bg-card p-10 text-center">
                <Bus className="mx-auto h-10 w-10 text-muted-foreground" />
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  No matching bus operators found
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Try clearing your search query or selecting additional coach types.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleOperators.map((op, index) => {
                    const coverageLabel =
                      op.coverageCities.length > 0
                        ? op.coverageCities.slice(0, 3).join(", ")
                        : op.address || "Bangladesh Intercity";

                    return (
                      <div
                        key={op._id}
                        className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-primary"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            {op.logo ? (
                              <img
                                src={op.logo}
                                alt={op.name}
                                className="h-10 w-10 rounded-[6px] border border-border object-cover"
                              />
                            ) : (
                              <span
                                className={`flex h-10 w-10 items-center justify-center rounded-[6px] text-sm font-bold ${getBadgeStyle(index)}`}
                              >
                                {getInitials(op.name)}
                              </span>
                            )}

                            {op.isVerified && (
                              <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 text-[11px] font-semibold text-on-success-container">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified
                              </span>
                            )}
                          </div>

                          <h3 className="mt-4 text-base font-semibold text-foreground">
                            {op.name}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                            {op.description?.replace(/^\[Demo Seed\]\s*/i, "") ||
                              "Verified Bangladesh intercity coach operator."}
                          </p>

                          <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{coverageLabel}</span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {op.coachTypes.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-[4px] bg-muted px-2 py-0.5 text-[11px] font-medium text-on-surface-variant"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <Link
                          href={`/operators/${op.slug}`}
                          className="mt-5 inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-border bg-card text-xs font-semibold text-secondary transition-colors hover:border-secondary hover:bg-muted"
                        >
                          <span>View Details</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>

                {hasMore && (
                  <div className="mt-7 flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) => prev + LOAD_MORE_STEP)
                      }
                      className="inline-flex h-10 items-center gap-2 rounded-[6px] border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      <span>Load More</span>
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function BusOperatorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading bus operators...
        </div>
      }
    >
      <BusOperatorsContent />
    </Suspense>
  );
}
