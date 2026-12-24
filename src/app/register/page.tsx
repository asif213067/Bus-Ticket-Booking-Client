"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ArrowRight,
  Bus,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Ticket,
  User,
} from "lucide-react";
import { registerCompany } from "@/lib/api";
import { authClient, signIn, signUp } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

type AccountType = "passenger" | "operator";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";
  const initialType: AccountType =
    searchParams.get("type") === "operator" ? "operator" : "passenger";

  const [accountType, setAccountType] = useState<AccountType>(initialType);

  // Passenger fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassengerPassword, setShowPassengerPassword] = useState(false);

  // Operator fields
  const [contactPersonName, setContactPersonName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [opPassword, setOpPassword] = useState("");
  const [showOperatorPassword, setShowOperatorPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validatePassword = (value: string): string | null => {
    if (value.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!/[A-Z]/.test(value)) {
      return "Password must contain at least one uppercase letter.";
    }
    return null;
  };

  const handlePassengerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const formattedPhone = phone.trim() ? `+880${phone.trim().replace(/^0+/, "")}` : undefined;

    setLoading(true);
    try {
      const res = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(formattedPhone ? { phone: formattedPhone } : {}),
      } as Parameters<typeof signUp.email>[0]);

      if (res.error) {
        setError(res.error.message || "Registration failed.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOperatorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const passwordError = validatePassword(opPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (companyName.trim().length < 2) {
      setError("Bus company name must be at least 2 characters.");
      return;
    }

    const formattedPhone = companyPhone.trim()
      ? `+880${companyPhone.trim().replace(/^0+/, "")}`
      : "";

    setLoading(true);
    try {
      const res = await signUp.email({
        name: contactPersonName.trim(),
        email: companyEmail.trim(),
        password: opPassword,
        ...(formattedPhone ? { phone: formattedPhone } : {}),
      } as Parameters<typeof signUp.email>[0]);

      if (res.error) {
        setError(res.error.message || "Operator registration failed.");
        return;
      }

      await registerCompany({
        name: companyName.trim(),
        email: companyEmail.trim(),
        phone: formattedPhone || companyPhone.trim(),
      });

      // Refresh Better Auth session so the promoted "operator" role is reflected immediately
      await authClient.getSession();

      const target = redirectTo !== "/" ? redirectTo : "/dashboard/operator";
      router.push(target);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Operator registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    await signIn.social({
      provider: "google",
      callbackURL: redirectTo,
    });
  };

  const isOperator = accountType === "operator";

  return (
    <div className="mx-auto my-8 w-full max-w-[500px] rounded-[8px] border border-border bg-card p-6 sm:my-10 sm:p-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-[-0.25px] text-foreground">
          {isOperator
            ? "Create Your Bus Operator Account"
            : "Create Your Pathik Account"}
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-on-surface-variant sm:text-sm">
          {isOperator
            ? "Register your bus company with Pathik and manage your bus services through one platform."
            : "Choose your account type to book intercity bus tickets or manage your bus company on Pathik."}
        </p>
      </div>

      {/* Account Type Tabs */}
      <div className="mt-6 grid grid-cols-2 rounded-[6px] border border-border bg-muted p-1">
        <button
          type="button"
          onClick={() => {
            setAccountType("passenger");
            setError(null);
          }}
          className={`inline-flex h-9 items-center justify-center gap-2 rounded-[4px] text-xs font-semibold transition-colors sm:text-sm ${
            !isOperator
              ? "border border-border bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Passenger</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAccountType("operator");
            setError(null);
          }}
          className={`inline-flex h-9 items-center justify-center gap-2 rounded-[4px] text-xs font-semibold transition-colors sm:text-sm ${
            isOperator
              ? "border border-border bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Bus className="h-4 w-4" />
          <span>Bus Operator</span>
        </button>
      </div>

      {/* Role Context Banner */}
      <div
        className={`mt-4 flex items-center gap-2.5 rounded-[6px] px-3.5 py-2.5 text-xs ${
          isOperator
            ? "bg-secondary-container text-on-secondary-container"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {isOperator ? (
          <Bus className="h-4 w-4 shrink-0" />
        ) : (
          <Ticket className="h-4 w-4 shrink-0" />
        )}
        <span>
          {isOperator ? (
            <>
              Creating a <strong>Bus Operator</strong> account to manage
              coaches, routes, and ticket counters.
            </>
          ) : (
            <>
              Creating a <strong>Passenger</strong> account for booking tickets
              and managing trips.
            </>
          )}
        </span>
      </div>

      {error && (
        <div className="mt-4 rounded-[6px] border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive sm:text-sm">
          {error}
        </div>
      )}

      {/* Passenger Form */}
      {!isOperator ? (
        <form onSubmit={handlePassengerSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="passenger-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="passenger-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Tanvir Ahmed"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="passenger-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="passenger-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., tanvir.ahmed@example.com"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="passenger-phone"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Phone Number
            </label>
            <div className="flex">
              <span className="inline-flex h-10 items-center rounded-l-[6px] border border-r-0 border-border bg-muted px-3 text-xs font-semibold text-on-surface-variant">
                +880
              </span>
              <input
                id="passenger-phone"
                type="tel"
                required
                minLength={6}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="1712-345678"
                className="h-10 w-full rounded-r-[6px] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="passenger-password"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="passenger-password"
                type={showPassengerPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars with 1 uppercase letter"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-10 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
              <button
                type="button"
                onClick={() => setShowPassengerPassword((prev) => !prev)}
                aria-label={
                  showPassengerPassword ? "Hide password" : "Show password"
                }
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassengerPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              At least 8 characters and 1 uppercase letter.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            <span>{loading ? "Creating account..." : "Create Account"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      ) : (
        /* Bus Operator Form */
        <form onSubmit={handleOperatorSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="operator-contact"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Contact Person&apos;s Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="operator-contact"
                type="text"
                required
                minLength={2}
                value={contactPersonName}
                onChange={(e) => setContactPersonName(e.target.value)}
                placeholder="e.g., Rafiqul Islam"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="operator-company"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Bus Company Name
            </label>
            <div className="relative">
              <Bus className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="operator-company"
                type="text"
                required
                minLength={2}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Desh Travels"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="operator-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Company Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="operator-email"
                type="email"
                required
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                placeholder="e.g., operations@deshtravels.com.bd"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="operator-phone"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Phone Number
            </label>
            <div className="flex">
              <span className="inline-flex h-10 items-center rounded-l-[6px] border border-r-0 border-border bg-muted px-3 text-xs font-semibold text-on-surface-variant">
                +880
              </span>
              <input
                id="operator-phone"
                type="tel"
                required
                minLength={6}
                value={companyPhone}
                onChange={(e) => setCompanyPhone(e.target.value)}
                placeholder="1711-000000"
                className="h-10 w-full rounded-r-[6px] border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="operator-password"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="operator-password"
                type={showOperatorPassword ? "text" : "password"}
                required
                minLength={8}
                value={opPassword}
                onChange={(e) => setOpPassword(e.target.value)}
                placeholder="Min. 8 chars with 1 uppercase letter"
                className="h-10 w-full rounded-[6px] border border-border bg-background pr-10 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none dark:bg-surface-elevated"
              />
              <button
                type="button"
                onClick={() => setShowOperatorPassword((prev) => !prev)}
                aria-label={
                  showOperatorPassword ? "Hide password" : "Show password"
                }
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showOperatorPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              At least 8 characters and 1 uppercase letter.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            <span>{loading ? "Creating account..." : "Create Account"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        <span>or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-[6px] border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-muted"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      <p className="mt-6 text-center text-xs text-on-surface-variant sm:text-sm">
        Already have an account?{" "}
        <Link
          href={`/login${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
          className="font-semibold text-primary hover:underline"
        >
          Log in.
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] bg-background px-4 py-6">
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-muted-foreground">
            Loading...
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </div>
  );
}
