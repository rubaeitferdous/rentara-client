"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { signIn, useSession } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";
import Loader from "@/components/Loader";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { data: session, isPending: sessionPending } = useSession();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(callbackUrl);
    }
  }, [session, sessionPending, callbackUrl, router]);

  async function performLogin(loginEmail: string, loginPass: string) {
    setLoading(true);
    try {
      const { error } = await signIn.email({
        email: loginEmail.trim().toLowerCase(),
        password: loginPass,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password.");
      }

      clearTokenCache();

      await Swal.fire({
        icon: "success",
        title: "Welcome Back!",
        text: "You have signed in successfully.",
        confirmButtonColor: "#1D4ED8",
        timer: 1400,
        showConfirmButton: false,
      });

      router.push(callbackUrl);
      router.refresh();
    } catch (err: any) {
      console.error("Login error:", err);
      toast.error(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    await performLogin(email, password);
  }

  const handleGoogleSignIn = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });
    } catch (err: any) {
      console.error("Google login error:", err);
      toast.error("Failed to connect with Google.");
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-card">
      {/* Left Obsidian Carbon Panel */}
      <div className="hidden md:flex bg-[#090D16] text-white p-8 sm:p-12 flex-col justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-extrabold tracking-tight text-base w-fit"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm">
            R
          </span>
          <span>RENTARA</span>
        </Link>

        <div className="space-y-4 my-10 max-w-lg">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            Precision Equipment Access,{" "}
            <span className="text-amber-400">Backed by Escrow Trust.</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Sign in via BetterAuth email/password or Google OAuth for automatic
            routing to your Customer, Owner Fleet, or Admin portal.
          </p>
        </div>

        <div className="text-xs font-mono-num text-slate-500">
          BETTERAUTH · RBAC PORTAL ROUTING
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="relative bg-card flex flex-col justify-center p-6 sm:p-12">
        <div className="flex items-center justify-between md:justify-end md:absolute md:top-6 md:right-6 mb-8 md:mb-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-sm text-foreground md:hidden"
          >
            <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-xs">
              R
            </span>
            <span>RENTARA</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Back to site
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="max-w-md mx-auto w-full space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
              Sign in to Rentara
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Redirected automatically to your role dashboard.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[11px] font-mono-num uppercase text-muted-foreground">
              or credentials
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-semibold block mb-1 text-foreground">
                Email Address
              </label>
              <input
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1 text-foreground">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            New to Rentara?{" "}
            <Link
              href="/register"
              className="text-primary font-semibold hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loader fullScreen message="Loading Sign In..." />}>
      <LoginContent />
    </Suspense>
  );
}
