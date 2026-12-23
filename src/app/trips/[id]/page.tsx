"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookmarkCheck, MapPin } from "lucide-react";
import { SeatMap } from "@/components/SeatMap";
import { Button } from "@/components/ui/button";
import { fetchTripById } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
} from "@/lib/format";
import type { TripDetail } from "@/types/booking";

export const PENDING_CHECKOUT_KEY = "pathik_pending_checkout";

function TripDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState("");
  const [droppingPoint, setDroppingPoint] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    setLoading(true);
    fetchTripById(params.id)
      .then((data) => {
        setTrip(data);
        const defaultBp = data.boardingPoints[0]?.location._id || "";
        const defaultDp = data.droppingPoints[0]?.location._id || "";
        setBoardingPoint(defaultBp);
        setDroppingPoint(defaultDp);

        try {
          const saved = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as {
              tripId: string;
              seatCodes: string[];
              boardingPoint?: string;
              droppingPoint?: string;
            };
            if (parsed.tripId === data._id && Array.isArray(parsed.seatCodes)) {
              const availableSet = new Set(
                data.seatInventory
                  .filter((s) => s.status === "available")
                  .map((s) => s.code),
              );
              setSelectedSeats(parsed.seatCodes.filter((c) => availableSet.has(c)));
              if (parsed.boardingPoint) setBoardingPoint(parsed.boardingPoint);
              if (parsed.droppingPoint) setDroppingPoint(parsed.droppingPoint);
            }
          }
        } catch {
          // ignore invalid sessionStorage
        }
      })
      .catch((err: Error) => setError(err.message || "Failed to load seat map."))
      .finally(() => setLoading(false));
  }, [params.id]);

  const toggleSeat = (code: string) => {
    setSelectedSeats((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
        Loading seat layout and live availability...
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-[8px] border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error || "Trip not found."}
        </div>
        <Link
          href="/search"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to results
        </Link>
      </div>
    );
  }

  const selectedSeatObjects = trip.seatInventory.filter((s) =>
    selectedSeats.includes(s.code),
  );
  const subtotalFare = selectedSeatObjects.reduce((sum, s) => sum + s.fare, 0);
  const serviceCharge = Math.round(subtotalFare * 0.02);
  const totalAmount = subtotalFare + serviceCharge;

  const boardingList =
    trip.boardingPoints.length > 0
      ? trip.boardingPoints
      : [{ location: trip.route.origin, time: trip.departureTime }];
  const droppingList =
    trip.droppingPoints.length > 0
      ? trip.droppingPoints
      : [{ location: trip.route.destination, time: trip.arrivalTime }];

  const handleProceed = () => {
    if (selectedSeats.length === 0) return;

    sessionStorage.setItem(
      PENDING_CHECKOUT_KEY,
      JSON.stringify({
        tripId: trip._id,
        seatCodes: selectedSeats,
        boardingPoint,
        droppingPoint,
      }),
    );

    if (!session?.user) {
      router.push(`/login?redirect=${encodeURIComponent(`/trips/${trip._id}`)}`);
      return;
    }

    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href={`/search?origin=${trip.route.origin._id}&destination=${trip.route.destination._id}&journeyDate=${trip.journeyDate}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Results</span>
      </Link>

      {/* Page Heading */}
      <div className="mt-3">
        <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground sm:text-[28px]">
          Select Your Seats · {trip.route.origin.city} → {trip.route.destination.city}
        </h1>
        <p className="mt-1 text-xs text-on-surface-variant sm:text-sm">
          {formatDhakaDate(trip.journeyDate)} ·{" "}
          {formatDhakaTime(trip.departureTime)} Departure ·{" "}
          {boardingList[0]?.location.name}
        </p>
      </div>

      {/* Legend Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-4 rounded-[8px] border border-border bg-card px-4 py-3 text-xs font-medium text-on-surface-variant">
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-[4px] border border-border bg-card dark:bg-surface-elevated" />
          Available
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-[4px] bg-primary" />
          Selected
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-[4px] border border-amber-400/70 bg-tertiary-container" />
          Reserved (Hold)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-[4px] border border-border bg-muted" />
          Booked
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-[4px] border border-destructive/50 bg-destructive/15" />
          Locked (Counter)
        </span>
      </div>

      {/* Seat Map + Booking Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {trip.bus.seatLayout ? (
            <SeatMap
              seatLayout={trip.bus.seatLayout}
              seatInventory={trip.seatInventory}
              selectedCodes={selectedSeats}
              onToggleSeat={toggleSeat}
              title={`${trip.company.name} · ${formatBusCategory(trip.busCategory)} (${trip.totalSeats} ${
                trip.busCategory === "ac_sleeper" ? "Berths" : "Seats"
              })`}
              farePerSeat={trip.baseFare}
            />
          ) : (
            <div className="rounded-[8px] border border-border bg-card p-6 text-sm text-muted-foreground">
              Seat layout not configured for this bus.
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[8px] border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground">
                Booking Summary
              </h2>
              <span className="rounded-[4px] bg-tertiary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                Deadline: {trip.company.reservationPaymentDeadlineHours ?? 48}h
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                  <MapPin className="h-3.5 w-3.5 text-secondary" />
                  Boarding Point
                </label>
                <select
                  value={boardingPoint}
                  onChange={(e) => setBoardingPoint(e.target.value)}
                  className="h-10 w-full rounded-[6px] border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-primary"
                >
                  {boardingList.map((bp) => (
                    <option key={bp.location._id} value={bp.location._id}>
                      {bp.location.name} ({formatDhakaTime(bp.time || trip.departureTime)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  Dropping Point
                </label>
                <select
                  value={droppingPoint}
                  onChange={(e) => setDroppingPoint(e.target.value)}
                  className="h-10 w-full rounded-[6px] border border-border bg-card px-2.5 text-xs text-foreground outline-none focus:border-primary"
                >
                  {droppingList.map((dp) => (
                    <option key={dp.location._id} value={dp.location._id}>
                      {dp.location.name} ({formatDhakaTime(dp.time || trip.arrivalTime)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Selected Seats</span>
                <span className="font-mono font-semibold text-foreground">
                  {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Ticket Fare</span>
                <span className="text-foreground tabular-nums">
                  {formatBDT(subtotalFare)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Platform Service Fee</span>
                <span className="text-foreground tabular-nums">
                  {formatBDT(serviceCharge)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold">
                <span className="text-foreground">Total Payable</span>
                <span className="text-xl text-foreground tabular-nums">
                  {formatBDT(totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-[6px] border border-border bg-surface-low p-3 text-[11px] leading-relaxed text-on-surface-variant dark:bg-surface-elevated">
              <div className="font-semibold text-foreground">
                Cancellation &amp; Refund Policy
              </div>
              90% refund if cancelled 24+ hours before departure; 75% between 12–24
              hours; 50% between 2–12 hours; non-refundable within 2 hours of
              departure.
            </div>

            <div className="mt-5 space-y-2.5">
              <Button
                type="button"
                disabled={selectedSeats.length === 0}
                onClick={handleProceed}
                className="h-11 w-full rounded-[6px] bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                <span>
                  {session?.user
                    ? "Continue to Checkout"
                    : "Sign In to Continue Checkout"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={selectedSeats.length === 0}
                onClick={handleProceed}
                className="h-10 w-full rounded-[6px] border-border bg-card text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
              >
                <BookmarkCheck className="h-4 w-4" />
                <span>Reserve Seat</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TripDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted-foreground">
          Loading seat plan...
        </div>
      }
    >
      <TripDetailsContent />
    </Suspense>
  );
}
