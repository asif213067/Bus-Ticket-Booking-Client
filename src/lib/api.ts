import { authClient } from "@/lib/auth-client";
import type {
  BookingRecord,
  LocationItem,
  PaymentMethod,
  PublicCompanyDetail,
  PublicCompanySummary,
  TripDetail,
  TripSummary,
  UserProfile,
} from "@/types/booking";

const configuredApiBaseUrl = process.env.NEXT_PUBLIC_SERVER_BASE_URL?.trim().replace(
  /\/+$/,
  "",
);

if (!configuredApiBaseUrl && process.env.NODE_ENV === "production") {
  console.warn(
    "[Pathik Config Warning] NEXT_PUBLIC_SERVER_BASE_URL is not set for this production build. Set it in Vercel Environment Variables to your deployed Render backend URL.",
  );
}

export const API_BASE_URL =
  configuredApiBaseUrl ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000");

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has("Content-Type") && rest.body) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;
    if (!token) {
      throw new Error("Please sign in to continue.");
    }
    reqHeaders.set("Authorization", `Bearer ${token}`);
  }

  if (!API_BASE_URL) {
    throw new Error(
      "Backend API URL is not configured (NEXT_PUBLIC_SERVER_BASE_URL).",
    );
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  const json = (await res.json().catch(() => ({}))) as Partial<ApiResponse<T>>;

  if (!res.ok) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }

  return json.data as T;
}

export function fetchLocations(params?: { city?: string; type?: string; search?: string }) {
  const qs = new URLSearchParams();
  if (params?.city) qs.set("city", params.city);
  if (params?.type) qs.set("type", params.type);
  if (params?.search) qs.set("search", params.search);
  const query = qs.toString();
  return apiFetch<LocationItem[]>(`/api/locations${query ? `?${query}` : ""}`);
}

export function searchTrips(params: {
  origin?: string;
  destination?: string;
  journeyDate?: string;
  busCategory?: string;
  minFare?: string;
  maxFare?: string;
  minSeats?: string;
  sortBy?: string;
}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) qs.set(k, v);
  });
  const query = qs.toString();
  return apiFetch<TripSummary[]>(`/api/trips${query ? `?${query}` : ""}`);
}

export function fetchTripById(tripId: string) {
  return apiFetch<TripDetail>(`/api/trips/${tripId}`);
}

export function fetchMyProfile() {
  return apiFetch<UserProfile>("/api/users/me", { auth: true });
}

export function createReservation(payload: {
  tripId: string;
  seatCodes: string[];
  bookingFor: "myself" | "someone_else";
  passengerName?: string;
  passengerPhone?: string;
  boardingPoint?: string;
  droppingPoint?: string;
}) {
  return apiFetch<BookingRecord>("/api/bookings/reserve", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function simulatePayment(payload: {
  bookingId: string;
  method: PaymentMethod;
  outcome: "success" | "failed" | "pending";
}) {
  return apiFetch<{ payment: unknown; booking: BookingRecord }>("/api/payments/simulate", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function fetchBookingTicket(bookingId: string) {
  return apiFetch<BookingRecord>(`/api/bookings/${bookingId}/ticket`, { auth: true });
}

export function fetchBookingById(bookingId: string) {
  return apiFetch<BookingRecord>(`/api/bookings/${bookingId}`, { auth: true });
}

export function fetchPublicCompanies(params?: { search?: string; coachType?: string }) {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.coachType) qs.set("coachType", params.coachType);
  const query = qs.toString();
  return apiFetch<PublicCompanySummary[]>(
    `/api/companies/public${query ? `?${query}` : ""}`,
  );
}

export function fetchPublicCompanyById(idOrSlug: string) {
  return apiFetch<PublicCompanyDetail>(`/api/companies/public/${idOrSlug}`);
}

export function registerCompany(payload: {
  name: string;
  email: string;
  phone: string;
  address?: string;
  description?: string;
}) {
  return apiFetch<{
    company: { _id: string; name: string; slug: string; status: string };
    registrationMode: "demo" | "production";
    rolePromoted: boolean;
  }>("/api/companies/register", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function fetchMyBookings(category?: "upcoming" | "completed" | "cancelled" | "pending") {
  const query = category ? `?category=${category}` : "";
  return apiFetch<BookingRecord[]>(`/api/bookings/my${query}`, { auth: true });
}
