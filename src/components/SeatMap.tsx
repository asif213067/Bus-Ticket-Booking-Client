"use client";

import { useState } from "react";
import { DoorOpen, Footprints, Gauge } from "lucide-react";
import type { BusSeatLayout, DeckName, TripSeat } from "@/types/booking";
import { formatBDT } from "@/lib/format";

interface SeatMapProps {
  seatLayout: BusSeatLayout;
  seatInventory: TripSeat[];
  selectedCodes: string[];
  onToggleSeat: (code: string) => void;
  title?: string;
  farePerSeat?: number;
}

export function SeatMap({
  seatLayout,
  seatInventory,
  selectedCodes,
  onToggleSeat,
  title,
  farePerSeat,
}: SeatMapProps) {
  const [activeDeck, setActiveDeck] = useState<DeckName>(
    seatLayout.decks[0]?.deck || "lower",
  );

  const inventoryMap = new Map(seatInventory.map((s) => [s.code, s]));
  const currentDeck =
    seatLayout.decks.find((d) => d.deck === activeDeck) || seatLayout.decks[0];

  if (!currentDeck) {
    return (
      <div className="rounded-[8px] border border-border bg-card p-6 text-sm text-muted-foreground">
        Seat layout unavailable.
      </div>
    );
  }

  const deckBookableSeats = currentDeck.cells.filter((c) => c.isBookable && c.code);
  const firstCode = deckBookableSeats[0]?.code;
  const lastCode = deckBookableSeats[deckBookableSeats.length - 1]?.code;
  const isSleeperDeck = deckBookableSeats.some(
    (c) => c.type === "single_berth" || c.type === "double_berth",
  );

  // Separate front structural row (row 1 if it has driver/door) from passenger rows
  const row1Cells = currentDeck.cells.filter((c) => c.row === 1);
  const hasFrontHeaderRow = row1Cells.some(
    (c) => c.type === "driver" || c.type === "door" || c.type === "stairs",
  );
  const startRow = hasFrontHeaderRow ? 2 : 1;

  return (
    <div className="rounded-[8px] border border-border bg-card p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <h2 className="text-sm font-bold text-foreground sm:text-base">
          {title || seatLayout.name || "Bus Seat Layout"}
        </h2>
        {farePerSeat !== undefined && (
          <span className="text-xs font-semibold text-primary tabular-nums sm:text-sm">
            {formatBDT(farePerSeat)} / {isSleeperDeck ? "berth" : "seat"}
          </span>
        )}
      </div>

      {/* Multi-Deck Tabs (AC Sleeper Lower / Upper Deck) */}
      {seatLayout.totalDecks > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            {seatLayout.decks.map((d) => {
              const active = currentDeck.deck === d.deck;
              return (
                <button
                  key={d.deck}
                  type="button"
                  onClick={() => setActiveDeck(d.deck)}
                  className={`rounded-[6px] px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                    active
                      ? "bg-[#B91C1C] text-white dark:bg-[#FCA5A5] dark:text-[#450A0A]"
                      : "border border-border bg-surface-low text-on-surface-variant hover:text-foreground dark:bg-surface-elevated"
                  }`}
                >
                  {d.deck} Deck
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-on-surface-variant">
            Showing {currentDeck.deck === "lower" ? "Lower" : "Upper"} Deck (
            {deckBookableSeats.length} {isSleeperDeck ? "Berths" : "Seats"}
            {firstCode && lastCode ? ` · ${firstCode} to ${lastCode}` : ""})
          </span>
        </div>
      )}

      {/* Coach Grid Container */}
      <div className="mt-5 overflow-x-auto">
        <div className="mx-auto w-fit min-w-[320px] rounded-[8px] border border-border bg-surface-low p-4 sm:p-5 dark:bg-background">
          {/* Front / Entrance / Driver Header */}
          <div className="mb-3 flex items-center justify-between gap-4 border-b border-dashed border-border pb-3">
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-secondary-container px-2.5 py-1 text-[11px] font-semibold text-on-secondary-container">
              <DoorOpen className="h-3.5 w-3.5" />
              Entrance / Exit
            </span>
            <span className="text-[11px] font-semibold text-muted-foreground">
              Front
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-card px-3 py-1 text-[11px] font-semibold text-on-surface-variant">
              Driver
              <Gauge className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Seat / Berth Rows */}
          <div className="space-y-2.5">
            {Array.from({ length: currentDeck.rows - startRow + 1 }).map((_, rIdx) => {
              const row = startRow + rIdx;
              const isFirstSeatRow = rIdx === 0;

              return (
                <div
                  key={row}
                  className="grid items-center gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${currentDeck.cols}, minmax(${
                      isSleeperDeck ? "76px" : "56px"
                    }, ${isSleeperDeck ? "96px" : "70px"}))`,
                  }}
                >
                  {Array.from({ length: currentDeck.cols }).map((__, cIdx) => {
                    const col = cIdx + 1;
                    const cell = currentDeck.cells.find(
                      (c) => c.row === row && c.col === col,
                    );

                    if (!cell || cell.type === "empty" || cell.type === "aisle") {
                      return (
                        <div
                          key={`${row}-${col}`}
                          className="flex h-10 items-center justify-center text-[11px] font-medium text-muted-foreground"
                        >
                          {cell?.type === "aisle"
                            ? isFirstSeatRow
                              ? "Aisle"
                              : "·"
                            : ""}
                        </div>
                      );
                    }

                    if (cell.type === "stairs") {
                      return (
                        <div
                          key={`${row}-${col}`}
                          className="flex h-10 items-center justify-center gap-1 rounded-[6px] border border-dashed border-border bg-card text-[10px] font-medium text-muted-foreground"
                        >
                          <Footprints className="h-3 w-3" />
                          <span>Stairs</span>
                        </div>
                      );
                    }

                    if (cell.type === "driver" || cell.type === "door") {
                      return (
                        <div
                          key={`${row}-${col}`}
                          className="flex h-10 items-center justify-center rounded-[6px] border border-border bg-card text-[10px] font-medium text-muted-foreground"
                        >
                          {cell.type === "driver" ? "Driver" : "Door"}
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

                    let tileClass =
                      "border-border bg-card text-foreground hover:border-primary hover:bg-primary/5 dark:bg-surface-elevated dark:hover:bg-primary/15";
                    let pillowClass = "bg-border dark:bg-muted-foreground/40";

                    if (isSelected) {
                      tileClass =
                        "border-primary bg-primary text-primary-foreground shadow-sm";
                      pillowClass = "bg-primary-foreground/50";
                    } else if (status === "reserved") {
                      tileClass =
                        "border-amber-400/70 bg-tertiary-container text-on-tertiary-container cursor-not-allowed";
                      pillowClass = "bg-amber-600/60 dark:bg-amber-400/60";
                    } else if (status === "booked") {
                      tileClass =
                        "border-border bg-muted text-muted-foreground cursor-not-allowed opacity-85";
                      pillowClass = "bg-muted-foreground/40";
                    } else if (status === "locked") {
                      tileClass =
                        "border-destructive/50 bg-destructive/15 text-destructive cursor-not-allowed";
                      pillowClass = "bg-destructive/50";
                    }

                    return (
                      <button
                        key={`${row}-${col}`}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => onToggleSeat(code)}
                        title={`${code} · ${status}${
                          seatInfo ? ` · ${formatBDT(seatInfo.fare)}` : ""
                        }`}
                        className={`flex flex-col items-center justify-center rounded-[6px] border font-mono text-xs font-semibold transition-colors ${
                          isBerth ? "h-14 gap-1.5" : "h-10"
                        } ${tileClass}`}
                      >
                        {isBerth && (
                          <span className={`h-1.5 w-7 rounded-full ${pillowClass}`} />
                        )}
                        <span>{code}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
