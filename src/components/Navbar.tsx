"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bus, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";

function getDashboardHref(role?: string): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/passenger";
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const [mobileOpen, setMobileOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "bn">("en");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pathik-theme");
    const shouldBeDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", shouldBeDark);
    setIsDark(shouldBeDark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("pathik-theme", next ? "dark" : "light");
    setIsDark(next);
  };

  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const dashboardHref = getDashboardHref(userRole);
  const avatarInitial = (
    session?.user?.name?.trim()?.[0] ||
    session?.user?.email?.trim()?.[0] ||
    "U"
  ).toUpperCase();

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Book Tickets", href: "/trips" },
    { label: "Bus Operators", href: "/operators" },
    { label: "About", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-card/95 backdrop-blur print:hidden">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
              <Bus className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-foreground uppercase">
              PATHIK
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href) && !item.href.startsWith("/#");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative py-5 transition-colors duration-100 ${
                    isActive
                      ? "text-primary"
                      : "text-on-surface-variant hover:text-foreground"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "en" ? "bn" : "en"))}
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-[#475569] dark:text-[#A7B4C6]" />
            <span>{lang === "en" ? "English / বাংলা" : "বাংলা / English"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-card text-[#475569] transition-colors hover:bg-muted dark:text-[#A7B4C6]"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isPending ? (
            <span className="px-2 text-xs text-muted-foreground">...</span>
          ) : session?.user ? (
            <Link
              href={dashboardHref}
              title={session.user.name || "Go to Dashboard"}
              aria-label="Open Dashboard"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{avatarInitial}</span>
              )}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-[6px] border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {session?.user && (
            <Link
              href={dashboardHref}
              title={session.user.name || "Go to Dashboard"}
              aria-label="Open Dashboard"
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-border bg-primary text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{avatarInitial}</span>
              )}
            </Link>
          )}
          <button
            type="button"
            className="rounded-[6px] p-2 text-foreground hover:bg-muted"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-foreground hover:text-[#173B63]"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === "en" ? "bn" : "en"))}
                className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-border px-2.5 text-xs font-medium"
              >
                <Globe className="h-3.5 w-3.5" />
                {lang === "en" ? "English / বাংলা" : "বাংলা / English"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-border"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
            {!session?.user && (
              <>
                <hr className="border-border" />
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-[6px] border border-border py-2 text-center"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-[6px] bg-[#173B63] py-2 text-center text-white"
                  >
                    Create Account
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
