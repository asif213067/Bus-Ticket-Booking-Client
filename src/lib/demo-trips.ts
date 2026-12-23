import type { BusCategory, TripSummary } from "@/types/booking";

/**
 * Reusable mock/demo trip dataset for Book Tickets UI preview, filtering, and sorting.
 * Kept strictly separate from production MongoDB records (every item has `isDemo: true`).
 */

interface DemoTripSeed {
  id: string;
  companyName: string;
  companySlug: string;
  isVerified: boolean;
  busName: string;
  busNumber: string;
  category: BusCategory;
  originCity: string;
  destinationCity: string;
  departureHour: number;
  departureMinute: number;
  durationMinutes: number;
  baseFare: number;
  totalSeats: number;
  availableSeats: number;
  amenities: string[];
}

const DEMO_SEEDS: DemoTripSeed[] = [
  {
    id: "demo-1",
    companyName: "Green Line Paribahan",
    companySlug: "green-line",
    isVerified: true,
    busName: "Scania K410 Double Decker",
    busNumber: "DHAKA-GL-101",
    category: "ac",
    originCity: "Dhaka",
    destinationCity: "Chattogram",
    departureHour: 7,
    departureMinute: 30,
    durationMinutes: 330,
    baseFare: 1200,
    totalSeats: 40,
    availableSeats: 18,
    amenities: ["AC", "WiFi", "Water"],
  },
  {
    id: "demo-2",
    companyName: "Hanif Enterprise",
    companySlug: "hanif-enterprise",
    isVerified: true,
    busName: "Hino AK1J Super",
    busNumber: "DHAKA-HE-204",
    category: "non_ac",
    originCity: "Dhaka",
    destinationCity: "Rajshahi",
    departureHour: 8,
    departureMinute: 0,
    durationMinutes: 345,
    baseFare: 650,
    totalSeats: 40,
    availableSeats: 24,
    amenities: ["Reading Light"],
  },
  {
    id: "demo-3",
    companyName: "Desh Travels",
    companySlug: "desh-travels",
    isVerified: true,
    busName: "Hyundai Universe Express",
    busNumber: "DHAKA-DT-305",
    category: "ac",
    originCity: "Dhaka",
    destinationCity: "Rajshahi",
    departureHour: 14,
    departureMinute: 15,
    durationMinutes: 330,
    baseFare: 1100,
    totalSeats: 40,
    availableSeats: 12,
    amenities: ["AC", "Charging", "Blanket"],
  },
  {
    id: "demo-4",
    companyName: "Shohag Paribahan",
    companySlug: "shohag-paribahan",
    isVerified: true,
    busName: "Mercedes-Benz Business",
    busNumber: "DHAKA-SP-112",
    category: "ac_sleeper",
    originCity: "Dhaka",
    destinationCity: "Cox's Bazar",
    departureHour: 22,
    departureMinute: 30,
    durationMinutes: 555,
    baseFare: 1800,
    totalSeats: 25,
    availableSeats: 9,
    amenities: ["Sleeper Berth", "AC", "Pillow"],
  },
  {
    id: "demo-5",
    companyName: "Ena Transport",
    companySlug: "ena-transport",
    isVerified: true,
    busName: "Hyundai Aero Queen",
    busNumber: "DHAKA-ET-408",
    category: "ac",
    originCity: "Dhaka",
    destinationCity: "Sylhet",
    departureHour: 9,
    departureMinute: 0,
    durationMinutes: 315,
    baseFare: 950,
    totalSeats: 40,
    availableSeats: 21,
    amenities: ["AC", "Water"],
  },
  {
    id: "demo-6",
    companyName: "London Express",
    companySlug: "london-express",
    isVerified: true,
    busName: "MAN Sleeper Coach",
    busNumber: "DHAKA-LE-502",
    category: "ac_sleeper",
    originCity: "Dhaka",
    destinationCity: "Sylhet",
    departureHour: 23,
    departureMinute: 0,
    durationMinutes: 310,
    baseFare: 1450,
    totalSeats: 25,
    availableSeats: 7,
    amenities: ["Sleeper Berth", "AC", "WiFi"],
  },
  {
    id: "demo-7",
    companyName: "Saudia Coach Service",
    companySlug: "saudia-coach",
    isVerified: true,
    busName: "Hino 1J Highway",
    busNumber: "DHAKA-SC-609",
    category: "non_ac",
    originCity: "Dhaka",
    destinationCity: "Chattogram",
    departureHour: 10,
    departureMinute: 30,
    durationMinutes: 360,
    baseFare: 680,
    totalSeats: 40,
    availableSeats: 30,
    amenities: ["Water"],
  },
  {
    id: "demo-8",
    companyName: "Shyamoli NR Travels",
    companySlug: "shyamoli-nr",
    isVerified: true,
    busName: "Volvo B11R Coach",
    busNumber: "DHAKA-SN-711",
    category: "ac",
    originCity: "Dhaka",
    destinationCity: "Rangpur",
    departureHour: 16,
    departureMinute: 0,
    durationMinutes: 390,
    baseFare: 1150,
    totalSeats: 40,
    availableSeats: 15,
    amenities: ["AC", "Charging"],
  },
  {
    id: "demo-9",
    companyName: "SR Travels",
    companySlug: "sr-travels",
    isVerified: true,
    busName: "Ashok Leyland Lynx",
    busNumber: "DHAKA-SR-803",
    category: "non_ac",
    originCity: "Dhaka",
    destinationCity: "Bogura",
    departureHour: 11,
    departureMinute: 15,
    durationMinutes: 285,
    baseFare: 580,
    totalSeats: 40,
    availableSeats: 26,
    amenities: ["Reading Light"],
  },
  {
    id: "demo-10",
    companyName: "Pabna Express",
    companySlug: "pabna-express",
    isVerified: false,
    busName: "Hino Plus Chair Coach",
    busNumber: "DHAKA-PE-901",
    category: "non_ac",
    originCity: "Dhaka",
    destinationCity: "Pabna",
    departureHour: 13,
    departureMinute: 0,
    durationMinutes: 270,
    baseFare: 550,
    totalSeats: 40,
    availableSeats: 19,
    amenities: ["Water"],
  },
  {
    id: "demo-11",
    companyName: "Saintmartin Hyundai",
    companySlug: "saintmartin-hyundai",
    isVerified: true,
    busName: "Hyundai Universe Sleeper",
    busNumber: "DHAKA-SM-104",
    category: "ac_sleeper",
    originCity: "Dhaka",
    destinationCity: "Cox's Bazar",
    departureHour: 21,
    departureMinute: 45,
    durationMinutes: 540,
    baseFare: 1750,
    totalSeats: 25,
    availableSeats: 5,
    amenities: ["Sleeper Berth", "AC", "Blanket"],
  },
  {
    id: "demo-12",
    companyName: "Eagle Paribahan",
    companySlug: "eagle-paribahan",
    isVerified: true,
    busName: "Scania Comfort AC",
    busNumber: "DHAKA-EP-220",
    category: "ac",
    originCity: "Dhaka",
    destinationCity: "Khulna",
    departureHour: 15,
    departureMinute: 30,
    durationMinutes: 285,
    baseFare: 1050,
    totalSeats: 40,
    availableSeats: 14,
    amenities: ["AC", "WiFi"],
  },
];

function buildIso(journeyDate: string, hour: number, minute: number, addMinutes = 0): string {
  const base = new Date(`${journeyDate}T00:00:00+06:00`);
  const ms = base.getTime() + (hour * 60 + minute + addMinutes) * 60 * 1000;
  return new Date(ms).toISOString();
}

export function getDemoTrips(journeyDate?: string): TripSummary[] {
  const dateStr =
    journeyDate && /^\d{4}-\d{2}-\d{2}$/.test(journeyDate)
      ? journeyDate
      : new Date().toISOString().slice(0, 10);

  return DEMO_SEEDS.map((seed) => {
    const depIso = buildIso(dateStr, seed.departureHour, seed.departureMinute);
    const arrIso = buildIso(
      dateStr,
      seed.departureHour,
      seed.departureMinute,
      seed.durationMinutes,
    );

    return {
      _id: seed.id,
      isDemo: true,
      company: {
        _id: `demo-co-${seed.companySlug}`,
        name: seed.companyName,
        slug: seed.companySlug,
        isVerified: seed.isVerified,
      },
      bus: {
        _id: `demo-bus-${seed.id}`,
        name: seed.busName,
        busNumber: seed.busNumber,
        category: seed.category,
        amenities: seed.amenities,
        images: [],
        totalSeats: seed.totalSeats,
      },
      route: {
        _id: `demo-route-${seed.id}`,
        name: `${seed.originCity} — ${seed.destinationCity}`,
        origin: {
          _id: `demo-loc-${seed.originCity.toLowerCase()}`,
          name: `${seed.originCity} Terminal`,
          city: seed.originCity,
          type: "terminal",
        },
        destination: {
          _id: `demo-loc-${seed.destinationCity.toLowerCase()}`,
          name: `${seed.destinationCity} Terminal`,
          city: seed.destinationCity,
          type: "terminal",
        },
        estimatedDurationMinutes: seed.durationMinutes,
      },
      busCategory: seed.category,
      departureTime: depIso,
      arrivalTime: arrIso,
      journeyDate: dateStr,
      baseFare: seed.baseFare,
      boardingPoints: [],
      droppingPoints: [],
      totalSeats: seed.totalSeats,
      availableSeats: seed.availableSeats,
      status: "scheduled",
    };
  });
}
