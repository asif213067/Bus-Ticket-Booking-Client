"use client";

import { useState } from "react";
import { Armchair, BedDouble, DoorOpen, Footprints, Gauge } from "lucide-react";
import type { BusSeatLayout, DeckName, TripSeat } from "@/types/booking";
import { formatBDT } from "@/lib/format";

interface SeatMapProps {
  seatLayout: BusSeatLayout;
  seatInventory: TripSeat[];
  selectedCodes: string[];
  onToggleSeat: (code: string) => void;
}

export function SeatMap({
  seatLayout,
  seatInventory,
  selectedCodes,
  onToggleSeat,
}: SeatMapProps) {
  const [activeDeck, setActiveDeck] = useState<DeckName>(
    seatLayout.decks[0]?.deck || "lower",
  );

  const inventoryMap = new Map(seatInventory.map((s) => [s.code, s]));
  const currentDeck =
    seatLayout.decks.find((d) => d.deck === activeDeck) || seatLayout.decks[0];

  if (!currentDeck) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Seat layout unavailable.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Select Seats / Berths
          </h2>
          <p className="text-xs text-slate-500">
            {seatLayout.name || "Bus Seat Layout"} · Click available seats to select
          </p>
        </div>

        {seatLayout.totalDecks > 1 && (
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {seatLayout.decks.map((d) => (
              <button
                key={d.deck}
                type="button"
                onClick={() => setActiveDeck(d.deck)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  currentDeck.deck === d.deck
                    ? "bg-teal-700 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {d.deck} Deck
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-4 w-4 rounded border border-teal-600 bg-white" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-4 w-4 rounded bg-teal-700" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-4 w-4 rounded border border-amber-300 bg-amber-100" />
          Reserved
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-4 w-4 rounded bg-slate-200" />
          Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-4 w-4 rounded border border-rose-200 bg-rose-100" />
          Locked
        </span>
      </div>

      {/* Grid */}
      <div className="mt-5 overflow-x-auto">
        <div
          className="mx-auto grid w-fit gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4"
          style={{
            gridTemplateColumns: `repeat(${currentDeck.cols}, minmax(44px, 56px))`,
          }}
        >
          {Array.from({ length: currentDeck.rows * currentDeck.cols }).map((_, idx) => {
            const row = Math.floor(idx / currentDeck.cols) + 1;
            const col = (idx % currentDeck.cols) + 1;
            const cell = currentDeck.cells.find(
              (c) => c.row === row && c.col === col,
            );

            if (!cell || cell.type === "empty" || cell.type === "aisle") {
              return <div key={`${row}-${col}`} className="h-11" />;
            }

            if (cell.type === "driver") {
              return (
                <div
                  key={`${row}-${col}`}
                  title="Driver"
                  className="flex h-11 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-[10px] font-medium text-slate-500"
                >
                  <Gauge className="h-3.5 w-3.5" />
                  <span>Driver</span>
                </div>
              );
            }

            if (cell.type === "door") {
              return (
                <div
                  key={`${row}-${col}`}
                  title="Door"
                  className="flex h-11 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 text-[10px] text-slate-500"
                >
                  <DoorOpen className="h-3.5 w-3.5" />
                  <span>Door</span>
                </div>
              );
            }

            if (cell.type === "stairs") {
              return (
                <div
                  key={`${row}-${col}`}
                  title="Stairs"
                  className="flex h-11 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 text-[10px] text-slate-500"
                >
                  <Footprints className="h-3.5 w-3.5" />
                  <span>Stairs</span>
                </div>
              );
            }

            const code = cell.code || "";
            const seatInfo = inventoryMap.get(code);
            const status = seatInfo?.status || "available";
            const isSelected = selectedCodes.includes(code);
            const isAvailable = status === "available";
            const isBerth =
              cell.type === "single_berth" || cell.type === "double_berth";

            let styleClass =
              "border-teal-600 bg-white text-slate-800 hover:bg-teal-50";
            if (isSelected) {
              styleClass = "border-teal-700 bg-teal-700 text-white shadow-sm";
            } else if (status === "reserved") {
              styleClass =
                "border-amber-300 bg-amber-100 text-amber-800 cursor-not-allowed";
            } else if (status === "booked") {
              styleClass =
                "border-slate-200 bg-slate-200 text-slate-400 cursor-not-allowed";
            } else if (status === "locked") {
              styleClass =
                "border-rose-200 bg-rose-100 text-rose-500 cursor-not-allowed";
            }

            return (
              <button
                key={`${row}-${col}`}
                type="button"
                disabled={!isAvailable}
                onClick={() => onToggleSeat(code)}
                title={`${code} · ${status}${seatInfo ? ` · ${formatBDT(seatInfo.fare)}` : ""}`}
                className={`flex h-11 flex-col items-center justify-center rounded-lg border text-[11px] font-semibold transition ${styleClass}`}
              >
                {isBerth ? (
                  <BedDouble className="h-3.5 w-3.5" />
                ) : (
                  <Armchair className="h-3.5 w-3.5" />
                )}
                <span>{code}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
