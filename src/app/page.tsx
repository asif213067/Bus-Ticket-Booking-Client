import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bus,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { SearchForm } from "@/components/SearchForm";

const POPULAR_CORRIDORS = [
  {
    route: "Dhaka → Rajshahi",
    bn: "ঢাকা → রাজশাহী",
    fare: "৳ 650",
    duration: "5h 45m avg",
    coaches: "32 daily coaches",
    operators: "Desh Travels, Hanif, Grameen Travels",
  },
  {
    route: "Dhaka → Chattogram",
    bn: "ঢাকা → চট্টগ্রাম",
    fare: "৳ 700",
    duration: "5h 30m avg",
    coaches: "48 daily coaches",
    operators: "Green Line, Shohag, Saudia Coach",
  },
  {
    route: "Dhaka → Sylhet",
    bn: "ঢাকা → সিলেট",
    fare: "৳ 650",
    duration: "5h 15m avg",
    coaches: "28 daily coaches",
    operators: "Ena Transport, London Express, Hanif",
  },
  {
    route: "Dhaka → Pabna",
    bn: "ঢাকা → পাবনা",
    fare: "৳ 550",
    duration: "4h 30m avg",
    coaches: "22 daily coaches",
    operators: "Pabna Express, Sarkar Travels, Shyamoli",
  },
  {
    route: "Dhaka → Bogura",
    bn: "ঢাকা → বগুড়া",
    fare: "৳ 580",
    duration: "4h 45m avg",
    coaches: "30 daily coaches",
    operators: "SR Travels, Shah Fateh Ali, TR Travels",
  },
  {
    route: "Rajshahi → Chattogram",
    bn: "রাজশাহী → চট্টগ্রাম",
    fare: "৳ 1,350",
    duration: "10h 30m avg",
    coaches: "Night Sleeper & AC Business",
    operators: "Desh Travels, Hanif",
  },
];

const OPERATORS = [
  {
    initials: "GL",
    badgeBg: "bg-secondary-container text-on-secondary-container",
    name: "Green Line Paribahan",
    desc: "Flagship Scania & double-decker intercity coaches with lounge boarding.",
    cities: "Dhaka, Chattogram, Sylhet",
    tags: ["AC", "Sleeper", "Business Class"],
  },
  {
    initials: "HE",
    badgeBg: "bg-primary text-primary-foreground",
    name: "Hanif Enterprise",
    desc: "High-frequency nationwide departures from major Dhaka terminals.",
    cities: "64 Districts Coverage",
    tags: ["AC", "Non-AC", "Sleeper"],
  },
  {
    initials: "DT",
    badgeBg: "bg-tertiary-container text-on-tertiary-container",
    name: "Desh Travels",
    desc: "Modern Hyundai Universe & sleeper coaches serving western corridors.",
    cities: "Dhaka, Rajshahi, Chattogram",
    tags: ["AC", "Non-AC", "Business Class"],
  },
  {
    initials: "SP",
    badgeBg: "bg-secondary-container text-on-secondary-container",
    name: "Shohag Paribahan",
    desc: "Trusted AC Business Class & punctual express highway service.",
    cities: "Dhaka, Chattogram, Khulna",
    tags: ["AC", "Non-AC", "Business Class"],
  },
];

const FEATURES = [
  {
    icon: CalendarCheck,
    iconBg: "bg-secondary-container text-secondary",
    title: "Easy Booking",
    desc: "Search routes, compare coach timings, and reserve your preferred seats in just a few clicks.",
  },
  {
    icon: ShieldCheck,
    iconBg: "bg-primary text-primary-foreground",
    title: "Trusted Bus Operators",
    desc: "Travel with verified Bangladesh intercity operators offering official counter fares with no hidden markups.",
  },
  {
    icon: CreditCard,
    iconBg: "bg-tertiary-container text-on-tertiary-container",
    title: "Secure Payments",
    desc: "Pay safely using bKash, Nagad, or debit and credit cards with instant refund protection.",
  },
  {
    icon: QrCode,
    iconBg: "bg-secondary-container text-secondary",
    title: "Digital Tickets",
    desc: "Receive your QR-enabled e-ticket immediately on your phone for smooth boarding at any counter.",
  },
];

const DESTINATIONS = [
  {
    name: "Cox's Bazar",
    photoLabel: "Cox's Bazar Photo",
    headerClass: "bg-secondary-container text-on-secondary-container",
    desc: "Walk along the world's longest natural sea beach and enjoy coastal sunsets.",
  },
  {
    name: "Sajek Valley",
    photoLabel: "Sajek Valley Photo",
    headerClass: "bg-primary text-primary-foreground",
    desc: "Wake up above the clouds in the scenic hill tracts of Rangamati.",
  },
  {
    name: "Sylhet",
    photoLabel: "Sylhet Photo",
    headerClass: "bg-tertiary-container text-on-tertiary-container",
    desc: "Explore lush emerald tea gardens, waterfalls, and misty haor wetlands.",
  },
  {
    name: "Sundarbans",
    photoLabel: "Sundarbans Photo",
    headerClass: "bg-secondary-container text-on-secondary-container",
    desc: "Discover the world's largest mangrove forest and serene river waterways.",
  },
];

const STEPS = [
  {
    step: 1,
    icon: Search,
    iconBg: "bg-secondary-container text-secondary",
    title: "Search Your Journey",
    desc: "Enter your departure, destination and travel date.",
  },
  {
    step: 2,
    icon: Bus,
    iconBg: "bg-primary text-primary-foreground",
    title: "Choose Your Bus & Seat",
    desc: "Compare available buses and select your preferred seat.",
  },
  {
    step: 3,
    icon: CreditCard,
    iconBg: "bg-tertiary-container text-on-tertiary-container",
    title: "Complete Your Payment",
    desc: "Enter passenger details and pay using an available payment method.",
  },
  {
    step: 4,
    icon: Ticket,
    iconBg: "bg-secondary-container text-secondary",
    title: "Get Your Ticket & Travel",
    desc: "Receive your booking confirmation and digital ticket.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* 1. Split Hero */}
      <section className="border-b border-border bg-card pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <h1 className="text-[30px] leading-[36px] font-bold tracking-[-0.5px] text-foreground sm:text-[44px] sm:leading-[52px] sm:tracking-[-0.75px]">
                Explore Bangladesh,
                <br />
                One Journey at a Time.
              </h1>
              <p className="mt-4 max-w-lg text-base leading-6 text-on-surface-variant">
                Discover intercity bus routes, compare trusted operators and book
                your journey across Bangladesh with ease.
              </p>

              <div className="mt-6">
                <Link
                  href="/trips"
                  className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <span>Book Your Journey</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-secondary" />
                <span>Book your next journey with confidence.</span>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-6 lg:justify-end">
              <Image
                src="/images/banner.png"
                alt="Intercity bus travelling through green hills of Bangladesh"
                width={640}
                height={420}
                priority
                className="h-auto w-full max-w-[500px] rounded-[8px] object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Search Bar */}
      <div className="relative z-10 mx-auto -mt-12 max-w-5xl px-4 sm:-mt-14 sm:px-6">
        <SearchForm />
      </div>

      {/* 2. Popular Intercity Corridors */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
              Popular Intercity Corridors
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#A7B4C6]">
              Explore popular bus routes across Bangladesh and find the right journey
              for your destination.
            </p>
          </div>
          <Link
            href="/trips"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#173B63] hover:underline dark:text-[#93C5FD]"
          >
            <span>View All Routes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {POPULAR_CORRIDORS.map((item) => (
            <div
              key={item.route}
              className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-[#173B63] dark:hover:border-[#93C5FD]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {item.route}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A7B4C6]">
                      {item.bn}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[#173B63] tabular-nums dark:text-[#93C5FD]">
                    From {item.fare}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-[#A7B4C6]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {item.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Bus className="h-3.5 w-3.5" />
                    {item.coaches}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="truncate text-[#64748B] dark:text-[#A7B4C6]">
                  {item.operators}
                </span>
                <Link
                  href="/trips"
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                >
                  <span>View Buses</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Travel with Trusted Bus Operators */}
      <section
        id="operators"
        className="mx-auto max-w-7xl px-4 pb-12 sm:px-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
              Travel with Trusted Bus Operators
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#A7B4C6]">
              Discover reliable bus operators and explore their services across
              Bangladesh.
            </p>
          </div>
          <Link
            href="/trips"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#173B63] hover:underline dark:text-[#93C5FD]"
          >
            <span>View All Bus Operators</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {OPERATORS.map((op) => (
            <div
              key={op.name}
              className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-5 transition-colors hover:border-[#173B63] dark:hover:border-[#93C5FD]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-[6px] text-sm font-bold ${op.badgeBg}`}
                  >
                    {op.initials}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-[4px] bg-success-container px-2 py-0.5 text-[11px] font-semibold text-on-success-container">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                </div>

                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {op.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A7B4C6]">
                  {op.desc}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#A7B4C6]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{op.cities}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {op.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[4px] bg-muted px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:text-[#A7B4C6]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                href="/trips"
                className="mt-5 inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-border bg-card text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-muted dark:text-[#2DD4BF]"
              >
                <span>View Buses</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Travel With Us */}
      <section
        id="travel-with-us"
        className="border-y border-border bg-card py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
              Travel With Us
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A7B4C6]">
              Enjoy a simpler, safer and more convenient way to travel across
              Bangladesh.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-[8px] border border-border bg-background p-6 text-center dark:bg-surface-elevated"
                >
                  <div
                    className={`mx-auto flex h-10 w-10 items-center justify-center rounded-[6px] ${feat.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#A7B4C6]">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Explore Bangladesh */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
            Explore Bangladesh
          </h2>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A7B4C6]">
            Discover beautiful destinations across Bangladesh and plan your next
            journey with Pathik.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((dest) => (
            <div
              key={dest.name}
              className="flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-card"
            >
              <div>
                <div
                  className={`flex h-40 flex-col items-center justify-center gap-2 ${dest.headerClass}`}
                >
                  <Camera className="h-5 w-5 opacity-80" />
                  <span className="text-xs font-semibold">{dest.photoLabel}</span>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-semibold text-foreground">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A7B4C6]">
                    {dest.desc}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <Link
                  href="/trips"
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[6px] border border-border bg-card text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-muted dark:text-[#2DD4BF]"
                >
                  <span>Explore Buses</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Your Journey, Step by Step */}
      <section
        id="journey-steps"
        className="border-t border-border bg-card py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
              Your Journey, Step by Step
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A7B4C6]">
              Booking your bus ticket with Pathik is simple and convenient.
            </p>
          </div>

          <div className="relative mt-10">
            <div className="pointer-events-none absolute top-4 right-[12%] left-[12%] hidden h-px bg-border lg:block" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.step} className="flex flex-col items-center">
                    <div className="relative z-10 mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#173B63] text-xs font-bold text-white dark:bg-[#93C5FD] dark:text-[#0B1220]">
                      {s.step}
                    </div>
                    <div className="w-full flex-1 rounded-[8px] border border-border bg-background p-6 text-center dark:bg-surface-elevated">
                      <div
                        className={`mx-auto flex h-10 w-10 items-center justify-center rounded-[6px] ${s.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-sm font-semibold text-foreground">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A7B4C6]">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
