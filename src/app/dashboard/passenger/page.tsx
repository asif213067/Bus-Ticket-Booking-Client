"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bus,
  CheckCircle2,
  Clock,
  Plus,
  QrCode,
  Ticket,
  XCircle,
} from "lucide-react";
import { DashboardShell, type DashboardNavItem } from "@/components/DashboardShell";
import { fetchMyBookings, fetchMyProfile } from "@/lib/api";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
} from "@/lib/format";
import type { BookingRecord, UserProfile } from "@/types/booking";

const PASSENGER_NAV: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/passenger", icon: "overview" },
  { label: "My Bookings", href: "/dashboard/passenger/bookings", icon: "bookings" },
  {
    label: "My Reservations",
    href: "/dashboard/passenger/reservations",
    icon: "reservations",
  },
  { label: "Settings", href: "/dashboard/passenger/settings", icon: "settings" },
];

export default function PassengerDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setNowMs(Date.now());

    Promise.all([fetchMyProfile(), fetchMyBookings()])
      .then(([userProfile, myBookings]) => {
        if (!active) return;
        if (userProfile.role === "operator") {
          router.replace("/dashboard/operator");
          return;
        }
        setProfile(userProfile);
        setBookings(myBookings);
      })
      .catch((err: Error) => {
        if (!active) return;
        if (err.message.toLowerCase().includes("sign in")) {
          router.replace("/login?redirect=/dashboard/passenger");
          return;
        }
        setError(err.message || "Failed to load passenger dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const stats = useMemo(() => {
    const upcoming = bookings
      .filter(
        (b) =>
          b.bookingStatus === "confirmed" &&
          (nowMs === 0 || new Date(b.trip.departureTime).getTime() >= nowMs),
      )
      .sort(
        (a, b) =>
          new Date(a.trip.departureTime).getTime() -
          new Date(b.trip.departureTime).getTime(),
      );

    const activeReservations = bookings.filter(
      (b) => b.bookingStatus === "pending",
    );
    const completed = bookings.filter((b) => b.bookingStatus === "completed");
    const uniqueRoutes = new Set(
      bookings
        .map((b) =>
          b.trip.route
            ? `${b.trip.route.origin.city}-${b.trip.route.destination.city}`
            : "",
        )
        .filter(Boolean),
    ).size;

    const recent = [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 4);

    return { upcoming, activeReservations, completed, uniqueRoutes, recent };
  }, [bookings, nowMs]);

  return (
    <DashboardShell roleLabel="PASSENGER DASHBOARD" navItems={PASSENGER_NAV}>
      {loading ? (
        <div className="space-y-6">
          <div className="h-14 w-72 animate-pulse rounded-[8px] bg-card" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-[8px] border border-border bg-card"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[8px] border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground">
                Welcome back, {profile?.name || "Traveler"}
              </h1>
              <p className="mt-1 text-sm text-on-surface-variant">
                Track your upcoming intercity journeys, active seat
                reservations, and recent booking activity.
              </p>
            </div>

            <Link
              href="/trips"
              className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              <span>Book a New Trip</span>
            </Link>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Upcoming Trips */}
            <div className="rounded-[8px] border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Upcoming Trips
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-muted text-primary">
                  <Bus className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-bold text-foreground tabular-nums">
                {stats.upcoming.length}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.upcoming[0]
                  ? `Next departure ${formatDhakaDate(stats.upcoming[0].trip.journeyDate)}`
                  : "No upcoming departures"}
              </p>
            </div>

            {/* Active Reservations */}
            <div className="rounded-[8px] border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Active Reservations
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-tertiary-container text-on-tertiary-container">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-bold text-foreground tabular-nums">
                {stats.activeReservations.length}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.activeReservations[0]
                  ? "Seat hold · Payment pending"
                  : "No active seat holds"}
              </p>
            </div>

            {/* Completed Trips */}
            <div className="rounded-[8px] border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Completed Trips
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-success-container text-on-success-container">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-bold text-foreground tabular-nums">
                {stats.completed.length}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {stats.uniqueRoutes} intercity route
                {stats.uniqueRoutes === 1 ? "" : "s"}
              </p>
            </div>

            {/* Total Bookings */}
            <div className="rounded-[8px] border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Total Bookings
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-secondary-container text-on-secondary-container">
                  <Ticket className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl font-bold text-foreground tabular-nums">
                {bookings.length}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Refund balance: {formatBDT(profile?.demoBalance ?? 0)}
              </p>
            </div>
          </div>

          {/* Main 2-Column Section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Upcoming Trips */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-foreground">
                  Upcoming Trips
                </h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {stats.upcoming.length} scheduled journey
                  {stats.upcoming.length === 1 ? "" : "s"}
                </span>
              </div>

              {stats.upcoming.length === 0 ? (
                <div className="mt-3 rounded-[8px] border border-border bg-card p-8 text-center">
                  <Bus className="mx-auto h-9 w-9 text-muted-foreground" />
                  <h3 className="mt-3 text-sm font-semibold text-foreground">
                    No upcoming trips scheduled
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Explore intercity routes and book your next seat on Pathik.
                  </p>
                  <Link
                    href="/trips"
                    className="mt-4 inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    Explore Routes
                  </Link>
                </div>
              ) : (
                <div className="mt-3 space-y-4">
                  {stats.upcoming.slice(0, 3).map((booking) => {
                    const originCity =
                      booking.trip.route?.origin.city || "Origin";
                    const destCity =
                      booking.trip.route?.destination.city || "Destination";
                    const boardingLabel = booking.boardingPoint?.name
                      ? ` (${booking.boardingPoint.name})`
                      : "";
                    const droppingLabel = booking.droppingPoint?.name
                      ? ` (${booking.droppingPoint.name})`
                      : "";
                    const seatCodes = booking.seats
                      .map((s) => s.code)
                      .join(", ");

                    return (
                      <div
                        key={booking._id}
                        className="rounded-[8px] border border-border bg-card p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 font-semibold text-on-success-container">
                              <CheckCircle2 className="h-3 w-3" />
                              Confirmed
                            </span>
                            <span className="text-muted-foreground">
                              {formatDhakaDate(booking.trip.journeyDate)}
                            </span>
                          </div>
                          <span className="font-mono text-muted-foreground">
                            PNR: {booking.bookingReference}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-bold text-foreground">
                              {originCity}
                              {boardingLabel} → {destCity}
                              {droppingLabel}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {booking.company.name} ·{" "}
                              {formatBusCategory(booking.trip.busCategory)}
                              {booking.trip.bus?.busNumber
                                ? ` (#${booking.trip.bus.busNumber})`
                                : ""}{" "}
                              · Seats {seatCodes}
                            </p>
                          </div>

                          <div className="text-left sm:text-right">
                            <div className="text-base font-bold text-foreground tabular-nums">
                              {formatDhakaTime(booking.trip.departureTime)}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {formatBDT(booking.totalAmount)}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5 text-xs">
                          <span className="text-muted-foreground">
                            Boarding:{" "}
                            {booking.boardingPoint?.name || `${originCity} Counter`}
                          </span>
                          <Link
                            href={`/tickets/${booking._id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-border bg-card px-3 text-xs font-semibold text-secondary transition-colors hover:border-secondary hover:bg-muted"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            <span>View Ticket</span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Booking Activity */}
            <div className="lg:col-span-5">
              <h2 className="text-base font-bold text-foreground">
                Recent Booking Activity
              </h2>

              <div className="mt-3 rounded-[8px] border border-border bg-card">
                {stats.recent.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    No recent booking activity yet.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {stats.recent.map((item) => {
                      const originCity =
                        item.trip.route?.origin.city || "Origin";
                      const destCity =
                        item.trip.route?.destination.city || "Destination";

                      let titlePrefix = "Booking";
                      let badgeLabel = "Pending";
                      let badgeClass =
                        "bg-tertiary-container text-on-tertiary-container";
                      let iconEl = <Clock className="h-4 w-4" />;
                      let iconWrap =
                        "bg-tertiary-container text-on-tertiary-container";

                      if (item.bookingStatus === "confirmed") {
                        titlePrefix = "Ticket Confirmed";
                        badgeLabel = "Paid";
                        badgeClass =
                          "bg-success-container text-on-success-container";
                        iconEl = <CheckCircle2 className="h-4 w-4" />;
                        iconWrap =
                          "bg-success-container text-on-success-container";
                      } else if (item.bookingStatus === "pending") {
                        titlePrefix = "Seat Hold";
                        badgeLabel = "Reserved";
                      } else if (item.bookingStatus === "completed") {
                        titlePrefix = "Trip Completed";
                        badgeLabel = "Completed";
                        badgeClass =
                          "bg-secondary-container text-on-secondary-container";
                        iconEl = <Bus className="h-4 w-4" />;
                        iconWrap =
                          "bg-secondary-container text-on-secondary-container";
                      } else if (item.bookingStatus === "cancelled") {
                        titlePrefix = "Cancelled";
                        badgeLabel =
                          item.paymentStatus === "refunded" ||
                          item.paymentStatus === "partially_refunded"
                            ? "Refunded"
                            : "Cancelled";
                        badgeClass = "bg-destructive/15 text-destructive";
                        iconEl = <XCircle className="h-4 w-4" />;
                        iconWrap = "bg-destructive/15 text-destructive";
                      } else if (item.bookingStatus === "expired") {
                        titlePrefix = "Hold Expired";
                        badgeLabel = "Expired";
                        badgeClass = "bg-muted text-muted-foreground";
                        iconEl = <XCircle className="h-4 w-4" />;
                        iconWrap = "bg-muted text-muted-foreground";
                      }

                      return (
                        <div
                          key={item._id}
                          className="flex items-start justify-between gap-3 p-4"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] ${iconWrap}`}
                            >
                              {iconEl}
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-foreground sm:text-sm">
                                {titlePrefix} · {originCity} → {destCity}
                              </div>
                              <div className="mt-0.5 text-[11px] text-muted-foreground">
                                {item.company.name} ·{" "}
                                {formatDhakaDate(item.createdAt)}
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                PNR: {item.bookingReference}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div className="text-xs font-bold text-foreground tabular-nums sm:text-sm">
                              {formatBDT(item.totalAmount)}
                            </div>
                            <span
                              className={`mt-1 inline-block rounded-[4px] px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}
                            >
                              {badgeLabel}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
