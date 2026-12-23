"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { fetchPublicCompanies } from "@/lib/api";
import type { PublicCompanySummary } from "@/types/booking";

const FEATURED_SLUGS = [
  "green-line-paribahan",
  "hanif-enterprise",
  "desh-travels",
  "shohagh-paribahan",
] as const;

const BADGE_CLASSES = [
  "bg-secondary-container text-on-secondary-container",
  "bg-primary text-primary-foreground",
  "bg-tertiary-container text-on-tertiary-container",
  "bg-secondary-container text-on-secondary-container",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function FeaturedOperators() {
  const [operators, setOperators] = useState<PublicCompanySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchPublicCompanies()
      .then((all) => {
        if (!active) return;
        const bySlug = new Map(all.map((c) => [c.slug, c]));
        const featured = FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
          (item): item is PublicCompanySummary => Boolean(item),
        );
        const featuredIds = new Set(featured.map((c) => c._id));
        const filled = [
          ...featured,
          ...all.filter((c) => !featuredIds.has(c._id)),
        ].slice(0, 4);
        setOperators(filled);
      })
      .catch(() => {
        if (active) setOperators([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-64 animate-pulse rounded-[8px] border border-border bg-card p-5"
          />
        ))}
      </div>
    );
  }

  if (operators.length === 0) {
    return (
      <div className="mt-6 rounded-[8px] border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        No verified bus operators available right now.
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {operators.map((op, idx) => {
        const citiesLabel =
          op.coverageCities.length > 0
            ? op.coverageCities.slice(0, 3).join(", ")
            : op.address || "Bangladesh Intercity";

        return (
          <div
            key={op._id}
            className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-[#173B63] dark:hover:border-[#93C5FD]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-[6px] text-sm font-bold ${BADGE_CLASSES[idx % BADGE_CLASSES.length]}`}
                >
                  {getInitials(op.name)}
                </span>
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
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569] dark:text-[#A7B4C6]">
                {op.description?.replace(/^\[Demo Seed\]\s*/i, "") ||
                  "Verified intercity bus operator."}
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#A7B4C6]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{citiesLabel}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {op.coachTypes.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[4px] bg-muted px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:text-[#A7B4C6]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={`/operators/${op.slug}`}
              className="mt-5 inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-border bg-card text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-muted dark:text-[#2DD4BF]"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
