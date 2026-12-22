"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, Bus, Clock, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SeatMap } from "@/components/SeatMap";
import { Button } from "@/components/ui/button";
import { fetchTripById } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
  formatDuration,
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

        // Restore previously selected seats if returning from login/register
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
      .catch((err: Error) => setError(err.message || "Failed to load trip details."))
      .finally(() => setLoading(false));
  }, [params.id]);

  const toggleSeat = (code: string) => {
    setSelectedSeats((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
        Loading trip details and live seat map...
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error || "Trip not found."}
        </div>
        <Link
          href="/trips"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to trips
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/trips"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search results
      </Link>

      {/* Trip Summary Header */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {trip.company.name}
              </h1>
              {trip.company.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {formatBusCategory(trip.busCategory)}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Bus className="h-4 w-4 text-teal-700" />
              {trip.bus.name} ({trip.bus.busNumber}) · {trip.route.origin.city} →{" "}
              {trip.route.destination.city}
            </p>
            {trip.bus.amenities.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {trip.bus.amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                  >
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="text-left sm:text-right">
            <div className="text-sm font-semibold text-slate-900">
              {formatDhakaDate(trip.journeyDate)}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-sm text-slate-600 sm:justify-end">
              <span>{formatDhakaTime(trip.departureTime)}</span>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(trip.departureTime, trip.arrivalTime)}
              </span>
              <span>{formatDhakaTime(trip.arrivalTime)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Seat Map + Checkout Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {trip.bus.seatLayout ? (
            <SeatMap
              seatLayout={trip.bus.seatLayout}
              seatInventory={trip.seatInventory}
              selectedCodes={selectedSeats}
              onToggleSeat={toggleSeat}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Seat layout not configured for this bus.
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              Booking Summary
            </h2>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-teal-700" />
                  Boarding Point
                </label>
                <select
                  value={boardingPoint}
                  onChange={(e) => setBoardingPoint(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                >
                  {trip.boardingPoints.map((bp) => (
                    <option key={bp.location._id} value={bp.location._id}>
                      {bp.location.city} — {bp.location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-amber-600" />
                  Dropping Point
                </label>
                <select
                  value={droppingPoint}
                  onChange={(e) => setDroppingPoint(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
                >
                  {trip.droppingPoints.map((dp) => (
                    <option key={dp.location._id} value={dp.location._id}>
                      {dp.location.city} — {dp.location.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Selected Seats</span>
                <span className="font-semibold text-slate-900">
                  {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-600">Ticket Fare</span>
                <span className="text-slate-900">{formatBDT(subtotalFare)}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-sm">
                <span className="text-slate-600">Service Charge (2%)</span>
                <span className="text-slate-900">{formatBDT(serviceCharge)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-base font-bold">
                <span className="text-slate-900">Total Payable</span>
                <span className="text-teal-700">{formatBDT(totalAmount)}</span>
              </div>
            </div>

            <Button
              type="button"
              disabled={selectedSeats.length === 0}
              onClick={handleProceed}
              className="mt-5 h-11 w-full bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
            >
              {session?.user
                ? "Continue to Checkout"
                : "Sign In to Continue Checkout"}
            </Button>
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
        <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
          Loading trip details...
        </div>
      }
    >
      <TripDetailsContent />
    </Suspense>
  );
}
