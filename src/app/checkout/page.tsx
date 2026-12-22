"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ShieldAlert, UserCheck, Users } from "lucide-react";
import { PENDING_CHECKOUT_KEY } from "@/app/trips/[id]/page";
import { Button } from "@/components/ui/button";
import {
  createReservation,
  fetchMyProfile,
  fetchTripById,
  simulatePayment,
} from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT, formatDhakaDate, formatDhakaTime } from "@/lib/format";
import type { BookingRecord, PaymentMethod, TripDetail } from "@/types/booking";

interface PendingSelection {
  tripId: string;
  seatCodes: string[];
  boardingPoint?: string;
  droppingPoint?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useSession();

  const [selection, setSelection] = useState<PendingSelection | null>(null);
  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [bookingFor, setBookingFor] = useState<"myself" | "someone_else">("myself");
  const [savedProfile, setSavedProfile] = useState<{ name: string; phone: string }>({
    name: "",
    phone: "",
  });
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bkash");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  useEffect(() => {
    if (sessionLoading) return;
    if (!session?.user) {
      router.replace("/login?redirect=/checkout");
      return;
    }

    const raw = sessionStorage.getItem(PENDING_CHECKOUT_KEY);
    if (!raw) {
      setLoading(false);
      return;
    }

    let parsed: PendingSelection;
    try {
      parsed = JSON.parse(raw) as PendingSelection;
    } catch {
      setLoading(false);
      return;
    }

    setSelection(parsed);

    Promise.all([fetchTripById(parsed.tripId), fetchMyProfile()])
      .then(([tripData, profile]) => {
        setTrip(tripData);
        const name = profile.name || session.user.name || "";
        const phone = profile.phone || "";
        setSavedProfile({ name, phone });
        setPassengerName(name);
        setPassengerPhone(phone);
      })
      .catch((err: Error) => setError(err.message || "Failed to load checkout."))
      .finally(() => setLoading(false));
  }, [sessionLoading, session, router]);

  const handleBookingForChange = (mode: "myself" | "someone_else") => {
    setBookingFor(mode);
    if (mode === "myself") {
      setPassengerName(savedProfile.name);
      setPassengerPhone(savedProfile.phone);
    } else {
      setPassengerName("");
      setPassengerPhone("");
    }
  };

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selection) return;
    setError(null);
    setSubmitting(true);
    try {
      const reserved = await createReservation({
        tripId: selection.tripId,
        seatCodes: selection.seatCodes,
        bookingFor,
        passengerName,
        passengerPhone,
        boardingPoint: selection.boardingPoint,
        droppingPoint: selection.droppingPoint,
      });
      setBooking(reserved);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to reserve seats.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async (outcome: "success" | "failed" | "pending") => {
    if (!booking) return;
    setError(null);
    setPaymentNotice(null);
    setSubmitting(true);
    try {
      const result = await simulatePayment({
        bookingId: booking._id,
        method: paymentMethod,
        outcome,
      });
      setBooking(result.booking);

      if (outcome === "success") {
        sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
        router.push(`/tickets/${result.booking._id}`);
      } else if (outcome === "failed") {
        setError("Simulated payment failed. Your seats are still reserved — you can retry payment.");
      } else {
        setPaymentNotice("Payment marked as pending verification. Complete payment before the deadline.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment processing failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || sessionLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500">
        Preparing checkout...
      </div>
    );
  }

  if (!selection || !trip) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <h1 className="text-xl font-bold text-slate-900">No seats selected</h1>
        <p className="mt-2 text-sm text-slate-500">
          Please search for a trip and select your seats first.
        </p>
        <Link
          href="/trips"
          className="mt-5 inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Browse Buses
        </Link>
      </div>
    );
  }

  const selectedSeatObjects = trip.seatInventory.filter((s) =>
    selection.seatCodes.includes(s.code),
  );
  const subtotal = selectedSeatObjects.reduce((sum, s) => sum + s.fare, 0);
  const serviceCharge = Math.round(subtotal * 0.02);
  const totalAmount = booking ? booking.totalAmount : subtotal + serviceCharge;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">Checkout &amp; Payment</h1>
      <p className="mt-1 text-sm text-slate-500">
        Review your journey, confirm passenger details, and complete simulated payment.
      </p>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {paymentNotice && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {paymentNotice}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {!booking ? (
            <form
              onSubmit={handleReserve}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-lg font-bold text-slate-900">
                1. Passenger Information
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleBookingForChange("myself")}
                  className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition ${
                    bookingFor === "myself"
                      ? "border-teal-700 bg-teal-50 text-teal-800"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <UserCheck className="h-4 w-4" />
                  Book for Myself
                </button>
                <button
                  type="button"
                  onClick={() => handleBookingForChange("someone_else")}
                  className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition ${
                    bookingFor === "someone_else"
                      ? "border-teal-700 bg-teal-50 text-teal-800"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Book for Someone Else
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Traveller Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="Enter traveller's full name"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Traveller Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={6}
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    placeholder="e.g. 01712345678"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="mt-6 h-11 w-full bg-teal-700 text-white hover:bg-teal-800"
              >
                {submitting ? "Reserving Seats..." : "Reserve Seats & Proceed to Payment"}
              </Button>
            </form>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">
                  Seats Reserved! Reference: {booking.bookingReference}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Traveller: {booking.passenger.name} ({booking.passenger.phone}) ·
                Payment deadline: {formatDhakaDate(booking.reservationExpiresAt)}{" "}
                {formatDhakaTime(booking.reservationExpiresAt)}
              </p>

              <h2 className="mt-6 flex items-center gap-2 text-lg font-bold text-slate-900">
                <CreditCard className="h-5 w-5 text-teal-700" />
                2. Simulated Payment
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Demo mode: No real money is charged.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(["bkash", "nagad", "rocket", "card"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`rounded-lg border py-2.5 text-sm font-semibold uppercase transition ${
                      paymentMethod === m
                        ? "border-teal-700 bg-teal-50 text-teal-800"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => handlePayment("success")}
                  className="h-11 flex-1 bg-teal-700 text-white hover:bg-teal-800"
                >
                  {submitting ? "Processing..." : `Pay ${formatBDT(totalAmount)} (Success)`}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handlePayment("failed")}
                  className="h-11"
                >
                  Simulate Fail
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handlePayment("pending")}
                  className="h-11"
                >
                  Simulate Pending
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Journey Summary</h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Operator</span>
                <span className="font-semibold text-slate-900">{trip.company.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Route</span>
                <span className="font-medium text-slate-900">
                  {trip.route.origin.city} → {trip.route.destination.city}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Departure</span>
                <span className="text-slate-900">
                  {formatDhakaDate(trip.journeyDate)} · {formatDhakaTime(trip.departureTime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Seats</span>
                <span className="font-semibold text-slate-900">
                  {selection.seatCodes.join(", ")}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Ticket Fare</span>
                <span>{formatBDT(booking ? booking.subtotalFare : subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service Charge</span>
                <span>{formatBDT(booking ? booking.serviceCharge : serviceCharge)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-bold">
                <span>Total Amount</span>
                <span className="text-teal-700">{formatBDT(totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
