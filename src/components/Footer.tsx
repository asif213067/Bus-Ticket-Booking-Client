import Link from "next/link";
import { Bus, Globe, Mail, MapPin, Phone } from "lucide-react";

const SOCIAL_LINKS = [
  {
    name: "GitHub",
    label: "GH",
    href: "https://github.com/asif213067",
  },
  {
    name: "LinkedIn",
    label: "in",
    href: "https://www.linkedin.com/in/asif-hosen/",
  },
  {
    name: "Portfolio",
    label: "web",
    href: "https://asif-hosen.vercel.app/",
  },
  {
    name: "Facebook",
    label: "f",
    href: "https://www.facebook.com/",
  },
  {
    name: "Twitter / X",
    label: "X",
    href: "https://x.com/",
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-card text-sm text-[#475569] dark:text-[#A7B4C6] print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
                <Bus className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight text-foreground uppercase">
                PATHIK
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-relaxed">
              Bangladesh&apos;s trusted intercity bus ticket booking platform connecting
              64 districts with verified operators and official counter fares.
            </p>
            <div className="mt-4 flex items-center gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  title={item.name}
                  className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-border bg-background text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {item.label === "web" ? (
                    <Globe className="h-3.5 w-3.5" />
                  ) : (
                    item.label
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Quick Links</h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li>
                <Link href="/" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Book Tickets
                </Link>
              </li>
              <li>
                <Link href="/#operators" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Bus Operators
                </Link>
              </li>
              <li>
                <Link href="/#travel-with-us" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground">Useful Links</h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li>
                <Link href="/#travel-with-us" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/#journey-steps" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/trips" className="hover:text-[#173B63] dark:hover:text-[#93C5FD]">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground">
              Contact Information
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>support@pathik.com.bd</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>16460 · +880 9612-016460</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>House 24, Road 11, Banani, Dhaka 1213, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-background/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span>© 2026 Pathik (পথিক). All rights reserved.</span>
          <span>24/7 Passenger Support · Bangladesh Intercity Bus Ticketing</span>
        </div>
      </div>
    </footer>
  );
}
