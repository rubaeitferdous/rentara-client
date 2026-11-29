"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Rentara Application Runtime Error:", error);
  }, [error]);

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 rounded-full bg-[#FBE3E0] text-[#A52A1D] flex items-center justify-center mb-6">
        <AlertTriangle className="w-9 h-9" />
      </div>

      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground mb-3">
        Unexpected system hiccup
      </h1>
      <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed mb-8">
        We encountered an unexpected problem rendering this view. Please try again
        or return to the home page.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-border bg-card text-foreground font-semibold text-sm hover:bg-muted transition-colors"
        >
          <Home className="w-4 h-4" />
          Return home
        </Link>
      </div>
    </div>
  );
}
