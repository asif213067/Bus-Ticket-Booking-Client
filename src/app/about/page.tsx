import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bus,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Eye,
  Flag,
  QrCode,
  ShieldCheck,
  User,
} from "lucide-react";

const PASSENGER_POINTS = [
  "Search intercity routes and departure schedules across Bangladesh",
  "Compare bus services, coach types, amenities, and fares",
  "Select preferred seats or sleeper berths on live coach layouts",
  "Book tickets, complete secure payments, and access digital tickets",
];

const OPERATOR_POINTS = [
  "Manage buses, routes, coach configurations, and departure schedules",
  "Coordinate both online passenger bookings and counter ticket sales",
  "Organize boarding counters and assign counter staff permissions",
  "Track trip occupancy, ticketing status, and daily business activity",
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: CalendarCheck,
    iconBg: "bg-primary text-primary-foreground",
    title: "Easy Booking",
    desc: "Search routes, compare coach options, and reserve your preferred seats in a few clear steps.",
  },
  {
    icon: ShieldCheck,
    iconBg: "bg-secondary-container text-secondary",
    title: "Trusted Bus Operators",
    desc: "Browse verified intercity bus companies with clear boarding points and official counter fares.",
  },
  {
    icon: CreditCard,
    iconBg: "bg-tertiary-container text-on-tertiary-container",
    title: "Secure Payments",
    desc: "Complete payments safely through trusted local mobile banking and card gateways.",
  },
  {
    icon: QrCode,
    iconBg: "bg-secondary-container text-secondary",
    title: "Digital Tickets",
    desc: "Receive instant digital e-tickets with QR verification ready for boarding at the counter.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* 1. Hero Banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="text-3xl font-bold tracking-[-0.25px] text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              Making Every Journey Easier.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Pathik connects passengers with intercity bus operators across
              Bangladesh, making route discovery, seat selection, and ticket
              booking straightforward and reliable.
            </p>
          </div>

          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-lg overflow-hidden rounded-[8px]">
              <Image
                src="/images/banner.png"
                alt="Pathik intercity bus illustration"
                width={640}
                height={420}
                priority
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Who We Are */}
      <section className="border-y border-border bg-card py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
            Who We Are
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Pathik is a dedicated intercity bus ticketing and operations
            platform built to bring passengers and bus companies together in one
            unified digital ecosystem. By connecting online seat booking with
            counter operations, Pathik helps travelers plan trips with clarity
            while giving operators structured tools to run daily services.
          </p>
        </div>
      </section>

      {/* 3. Our Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
            Our Mission &amp; Vision
          </h2>
          <p className="mt-1.5 text-sm text-on-surface-variant">
            Guiding how we build dependable travel experiences for passengers
            and operators.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[8px] border border-border bg-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
              <Flag className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Our Mission
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              To simplify intercity bus travel across Bangladesh by offering
              transparent schedules, clear seat selection, and dependable digital
              ticketing while equipping bus operators with practical tools for
              daily operations.
            </p>
          </div>

          <div className="rounded-[8px] border border-border bg-card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-secondary-container text-secondary">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Our Vision
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              To establish a connected, modern road-transport ecosystem where
              every intercity journey in Bangladesh is easy to discover, book,
              and manage from departure to arrival.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Who Pathik Serves */}
      <section className="border-y border-border bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
              Who Pathik Serves
            </h2>
            <p className="mt-1.5 text-sm text-on-surface-variant">
              Purpose-built tools for both everyday travelers and intercity bus
              companies.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* For Passengers */}
            <div className="rounded-[8px] border border-border bg-background p-6 dark:bg-surface-elevated">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    For Passengers
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    End-to-end trip planning and digital ticketing
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                Travelers can plan intercity trips with full visibility into
                schedules, seat availability, and counter fares:
              </p>

              <ul className="mt-4 space-y-2.5">
                {PASSENGER_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs text-foreground sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* For Bus Operators */}
            <div className="rounded-[8px] border border-border bg-background p-6 dark:bg-surface-elevated">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-secondary-foreground">
                  <Bus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    For Bus Operators
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Centralized fleet, counter, and booking management
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                Bus companies gain a unified operational workspace to coordinate
                fleets, counters, and daily departures:
              </p>

              <ul className="mt-4 space-y-2.5">
                {OPERATOR_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs text-foreground sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Pathik? */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.25px] text-foreground">
            Why Choose Pathik?
          </h2>
          <p className="mt-1.5 text-sm text-on-surface-variant">
            Designed around clarity, reliability, and peace of mind for every
            trip.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[8px] border border-border bg-card p-6"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[6px] ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Our Commitment */}
      <section className="border-y border-border bg-card py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="rounded-[8px] border border-border bg-background px-6 py-10 text-center dark:bg-surface-elevated">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-container">
              <ShieldCheck className="h-3.5 w-3.5" />
              Transparent &amp; Reliable
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-[-0.25px] text-foreground sm:text-2xl">
              Our Commitment
            </h2>
            <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-on-surface-variant">
              Pathik is committed to convenience, fare transparency, reliable
              booking information, and steadily improving the intercity bus
              travel experience for everyone on the road.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Dual Bottom CTA Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-6 sm:p-7">
            <div>
              <span className="text-xs font-semibold text-primary">
                For Passengers
              </span>
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                Ready for Your Next Journey?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                Explore available intercity routes, choose your seat, and book
                your ticket online in minutes.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/trips"
                className="inline-flex h-10 items-center gap-2 rounded-[6px] bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:text-sm"
              >
                <span>Book Tickets</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[8px] border border-border bg-card p-6 sm:p-7">
            <div>
              <span className="text-xs font-semibold text-secondary">
                For Bus Operators
              </span>
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                Grow Your Bus Business with Pathik
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                Bring your fleet, routes, and ticket counters onto Pathik to
                streamline daily operations and reach more travelers.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/register"
                className="inline-flex h-10 items-center gap-2 rounded-[6px] border border-secondary bg-card px-5 text-xs font-semibold text-secondary transition-colors hover:bg-secondary-container/40 sm:text-sm"
              >
                <span>Become a Bus Operator</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
