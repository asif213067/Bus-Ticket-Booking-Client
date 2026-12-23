export type LocationType = "city" | "terminal" | "boarding_point" | "dropping_point";

export interface LocationItem {
  _id: string;
  name: string;
  city: string;
  type: LocationType;
  district?: string;
  address?: string;
}

export type BusCategory = "non_ac" | "ac" | "ac_sleeper";
export type DeckName = "lower" | "upper";
export type SeatCellType =
  | "seat"
  | "single_berth"
  | "double_berth"
  | "aisle"
  | "empty"
  | "driver"
  | "door"
  | "stairs";

export interface BusLayoutCell {
  code?: string;
  type: SeatCellType;
  row: number;
  col: number;
  isBookable: boolean;
  fareMultiplier: number;
}

export interface BusDeck {
  deck: DeckName;
  rows: number;
  cols: number;
  cells: BusLayoutCell[];
}

export interface BusSeatLayout {
  name?: string;
  totalDecks: number;
  decks: BusDeck[];
}

export type SeatInventoryStatus = "available" | "reserved" | "booked" | "locked";

export interface TripSeat {
  code: string;
  deck: DeckName;
  type: "seat" | "single_berth" | "double_berth";
  row: number;
  col: number;
  fare: number;
  status: SeatInventoryStatus;
  reservedUntil?: string;
}

export interface TripPoint {
  location: LocationItem;
  time?: string;
}

export interface TripSummary {
  _id: string;
  company: {
    _id: string;
    name: string;
    slug: string;
    logo?: string;
    isVerified: boolean;
    reservationPaymentDeadlineHours?: number;
  };
  bus: {
    _id: string;
    name: string;
    busNumber: string;
    category: BusCategory;
    amenities: string[];
    images: string[];
    totalSeats: number;
    seatLayout?: BusSeatLayout;
  };
  route: {
    _id: string;
    name: string;
    origin: LocationItem;
    destination: LocationItem;
    distanceKm?: number;
    estimatedDurationMinutes?: number;
  };
  busCategory: BusCategory;
  departureTime: string;
  arrivalTime: string;
  journeyDate: string;
  baseFare: number;
  boardingPoints: TripPoint[];
  droppingPoints: TripPoint[];
  totalSeats: number;
  availableSeats: number;
  status: "scheduled" | "boarding" | "departed" | "completed" | "cancelled";
  isDemo?: boolean;
}

export interface TripDetail extends TripSummary {
  seatInventory: TripSeat[];
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "expired";
export type PaymentStatus = "pending" | "successful" | "failed" | "refunded" | "partially_refunded";
export type PaymentMethod = "bkash" | "nagad" | "rocket" | "card";

export interface BookingRecord {
  _id: string;
  bookingReference: string;
  bookingChannel: "online" | "counter";
  bookingFor: "myself" | "someone_else";
  passenger: {
    name: string;
    phone: string;
  };
  company: {
    _id: string;
    name: string;
    slug: string;
    phone?: string;
    email?: string;
  };
  trip: {
    _id: string;
    departureTime: string;
    arrivalTime: string;
    journeyDate: string;
    busCategory: BusCategory;
    status: string;
    bus?: { name: string; busNumber: string; category: BusCategory };
    route?: {
      name: string;
      origin: LocationItem;
      destination: LocationItem;
    };
  };
  boardingPoint?: LocationItem;
  droppingPoint?: LocationItem;
  seats: Array<{
    code: string;
    deck: DeckName;
    type: "seat" | "single_berth" | "double_berth";
    fare: number;
  }>;
  subtotalFare: number;
  serviceCharge: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  reservationExpiresAt: string;
  qrPayload?: string;
  confirmedAt?: string;
  createdAt: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "passenger" | "operator" | "admin";
  demoBalance?: number;
}

export type PublicCoachType = "AC" | "Non-AC" | "Sleeper" | "Business Class";

export interface PublicCompanySummary {
  _id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address?: string;
  website?: string;
  counters?: string[];
  description?: string;
  logo?: string;
  isVerified: boolean;
  fleetCount: number;
  routeCount: number;
  activeTripCount: number;
  coachTypes: PublicCoachType[];
  coverageCities: string[];
}

export interface PublicCompanyDetail {
  _id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address?: string;
  website?: string;
  counters?: string[];
  description?: string;
  logo?: string;
  licenseNumber?: string;
  isVerified: boolean;
  reservationPaymentDeadlineHours?: number;
  coachTypes: PublicCoachType[];
  coverageCities: string[];
  fleet: {
    totalBuses: number;
    buses: Array<{
      _id: string;
      name: string;
      busNumber: string;
      category: BusCategory;
      totalSeats: number;
      amenities: string[];
      seatLayoutName?: string;
    }>;
  };
  routes: Array<{
    _id: string;
    name: string;
    origin: { _id: string; name: string; city: string; district?: string };
    destination: { _id: string; name: string; city: string; district?: string };
    distanceKm?: number;
    estimatedDurationMinutes?: number;
  }>;
  activeTripCount: number;
  upcomingTrips: TripSummary[];
}
