"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { Booking } from "@/types";
import { AlertTriangle, Check } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const confirmedRef = useRef(false);

  useEffect(() => {
    if (confirmedRef.current) return;
    confirmedRef.current = true;

    if (!sessionId) {
      setStatus("error");
      setErrorMessage("No payment session reference found in URL.");
      return;
    }

    api<{ booking: Booking; alreadyProcessed?: boolean }>("/payments/confirm", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        setBooking(res.booking);
        setStatus("success");
      })
      .catch((err) => {
        console.error("Payment confirmation error:", err);
        setStatus("error");
        setErrorMessage(
          err.message || "Failed to confirm payment with the payment gateway."
        );
      });
  }, [sessionId]);

  if (status === "loading") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <Loader message="Confirming Stripe payment and securing booking..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#FBE3E0] text-[#A52A1D] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Payment verification notice
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {errorMessage ||
              "We were unable to complete automated payment verification."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/equipment"
            className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm"
          >
            Explore equipment
          </Link>
          <Link
            href="/dashboard/customer"
            className="px-6 py-3 rounded-full border border-border bg-card text-foreground font-semibold text-sm"
          >
            Check dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[540px] mx-auto px-4 py-12 md:py-20">
      <div className="rounded-[32px] bg-card border border-border p-8 sm:p-10 space-y-7 text-center">
        {/* Signal Lime Check Circle */}
        <div className="w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] rounded-full bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center mx-auto">
          <Check className="w-16 h-16 stroke-[3]" />
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-[32px] font-bold tracking-tight text-foreground">
            Payment successful
          </h1>
          <p className="text-sm text-muted-foreground">
            Your rental is confirmed. A receipt is on its way.
          </p>
        </div>

        {booking && (
          <>
            <div className="text-left divide-y divide-border text-sm">
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Equipment</span>
                <span className="font-semibold text-foreground text-right">
                  {booking.equipmentName}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Rental window</span>
                <span className="font-semibold text-foreground text-right">
                  {formatDate(booking.startDate, { month: "short", day: "numeric" })} →{" "}
                  {formatDate(booking.endDate, { month: "short", day: "numeric" })}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Units</span>
                <span className="font-semibold text-foreground">{booking.quantity}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Session</span>
                <span className="font-mono font-semibold text-foreground truncate max-w-[200px]">
                  {booking.sessionId || booking._id}
                </span>
              </div>
            </div>

            <div className="rounded-[16px] bg-background p-5 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Total paid (USD)
              </span>
              <span className="font-heading text-[26px] font-bold text-primary">
                ${Number(booking.totalAmount || 0).toFixed(2)}
              </span>
            </div>
          </>
        )}

        <Link
          href="/dashboard/customer"
          className="w-full h-[52px] rounded-full bg-primary text-primary-foreground text-[15px] font-semibold flex items-center justify-center hover:opacity-90 transition-opacity"
        >
          View in My Rentals
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Loader fullScreen message="Loading confirmation..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
