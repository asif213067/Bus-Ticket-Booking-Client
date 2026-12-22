"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, Bus, CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchBookingTicket } from "@/lib/api";
import {
  formatBDT,
  formatBusCategory,
  formatDhakaDate,
  formatDhakaTime,
} from "@/lib/format";
import type { BookingRecord } from "@/types/booking";

function DigitalTicketContent() {
  const params = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<BookingRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    setLoading(true);
    fetchBookingTicket(params.id)
      .then(async (data) => {
        setTicket(data);
        const payload =
          data.qrPayload ||
          JSON.stringify({
            ref: data.bookingReference,
            seats: data.seats.map((s) => s.code),
          });
        const url = await QRCode.toDataURL(payload, { width: 180, margin: 1 });
        setQrDataUrl(url);
      })
      .catch((err: Error) => setError(err.message || "Failed to load ticket."))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-slate-500">
        Generating digital ticket...
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error || "Ticket unavailable."}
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Book another ticket
        </Link>
        <Button
          type="button"
          onClick={() => window.print()}
          className="bg-teal-700 text-white hover:bg-teal-800"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Ticket Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-teal-800 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <Bus className="h-7 w-7" />
            <div>
              <div className="text-lg font-bold">Pathik E-Ticket</div>
              <div className="text-xs text-teal-100">{ticket.company.name}</div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs text-teal-200 uppercase">Booking Reference</div>
            <div className="font-mono text-lg font-bold">{ticket.bookingReference}</div>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12">
          <div className="space-y-4 sm:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {ticket.bookingStatus.toUpperCase()}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                Payment: {ticket.paymentStatus.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">Passenger Name</div>
                <div className="font-semibold text-slate-900">
                  {ticket.passenger.name}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Phone Number</div>
                <div className="font-semibold text-slate-900">
                  {ticket.passenger.phone}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Route</div>
                <div className="font-medium text-slate-900">
                  {ticket.trip.route
                    ? `${ticket.trip.route.origin.city} → ${ticket.trip.route.destination.city}`
                    : "Intercity Route"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Journey Date &amp; Time</div>
                <div className="font-medium text-slate-900">
                  {formatDhakaDate(ticket.trip.journeyDate)} ·{" "}
                  {formatDhakaTime(ticket.trip.departureTime)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Bus &amp; Category</div>
                <div className="font-medium text-slate-900">
                  {ticket.trip.bus?.name || "Coach"} (
                  {formatBusCategory(ticket.trip.busCategory)})
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Seat(s)</div>
                <div className="font-bold text-teal-700">
                  {ticket.seats.map((s) => s.code).join(", ")}
                </div>
              </div>
              {ticket.boardingPoint && (
                <div>
                  <div className="text-xs text-slate-500">Boarding Point</div>
                  <div className="text-slate-900">
                    {ticket.boardingPoint.city} — {ticket.boardingPoint.name}
                  </div>
                </div>
              )}
              {ticket.droppingPoint && (
                <div>
                  <div className="text-xs text-slate-500">Dropping Point</div>
                  <div className="text-slate-900">
                    {ticket.droppingPoint.city} — {ticket.droppingPoint.name}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold">
              <span className="text-slate-700">Total Paid</span>
              <span className="text-lg text-teal-700">
                {formatBDT(ticket.totalAmount)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:col-span-4">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code for ${ticket.bookingReference}`}
                className="h-40 w-40 rounded-lg bg-white p-2"
              />
            )}
            <span className="mt-2 text-center text-xs font-medium text-slate-500">
              Scan for ticket verification
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DigitalTicketPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-slate-500">
          Loading digital ticket...
        </div>
      }
    >
      <DigitalTicketContent />
    </Suspense>
  );
}
