"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import Loader from "@/components/Loader";
import InvoiceModal from "@/components/dashboard/InvoiceModal";
import { formatDate } from "@/lib/utils";
import type { Booking } from "@/types";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [invoiceOpen, setInvoiceOpen] = useState(false);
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
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-foreground">
            Payment Verification Notice
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {errorMessage ||
              "We were unable to complete automated payment verification."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/equipment"
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs"
          >
            Explore Catalog
          </Link>
          <Link
            href="/dashboard/customer"
            className="px-5 py-2.5 rounded-xl border border-border bg-secondary text-foreground font-semibold text-xs"
          >
            Check Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-10 flex justify-center">
      <div className="bg-card border border-border rounded-2xl p-8 max-w-lg w-full text-center space-y-5 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            Escrow Payment Confirmed
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Stripe checkout succeeded. Funds are held securely until verified
            equipment handoff.
          </p>
        </div>

        {booking && (
          <div className="bg-secondary border border-border rounded-xl p-4 text-left space-y-2 text-xs font-mono-num">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Reference</span>
              <strong className="text-foreground">
                RNT-{booking._id.slice(-6).toUpperCase()}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Equipment</span>
              <strong className="text-foreground text-right">
                {booking.equipmentName}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Dates</span>
              <strong className="text-foreground">
                {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Total Paid</span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                ${Number(booking.totalAmount || 0).toFixed(2)} USD
              </strong>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Link
            href="/dashboard/customer"
            className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center hover:opacity-90"
          >
            View My Rentals
          </Link>
          {booking && (
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className="flex-1 py-2.5 rounded-xl bg-secondary border border-border text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
            >
              View Invoice
            </button>
          )}
        </div>
      </div>

      {invoiceOpen && booking && (
        <InvoiceModal booking={booking} onClose={() => setInvoiceOpen(false)} />
      )}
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
