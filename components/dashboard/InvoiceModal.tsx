"use client";

import type { Booking } from "@/types";
import StatusBadge from "./StatusBadge";
import { formatDate, calculateRentalDays } from "@/lib/utils";
import { X, ShieldCheck, Printer } from "lucide-react";

interface InvoiceModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export default function InvoiceModal({ booking, onClose }: InvoiceModalProps) {
  if (!booking) return null;

  const start = formatDate(booking.startDate, {
    month: "short",
    day: "numeric",
  });
  const end = formatDate(booking.endDate, {
    month: "short",
    day: "numeric",
  });
  const bookedDate = formatDate(booking.createdAt, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const rentalDays = calculateRentalDays(booking.startDate, booking.endDate);
  const invoiceCode = `RNT-${booking._id.slice(-4).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Stripe Escrow Invoice"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090D16]/75 backdrop-blur-sm print:p-0 print:bg-white"
    >
      <div className="relative w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none print:w-full">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-muted border-b border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo/rentara-icon.svg"
              alt="Rentara"
              className="w-8 h-8 rounded-lg ring-1 ring-border/60 shrink-0"
            />
            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                Rentara Escrow Invoice
              </h2>
              <p className="text-[11px] font-mono-num text-muted-foreground">
                {invoiceCode} · {bookedDate}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer shrink-0 print:hidden"
            aria-label="Close invoice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-foreground">
          {/* Status & Asset Summary */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                {booking.equipmentName}
              </p>
              <p className="text-[11px] font-mono-num text-muted-foreground mt-0.5">
                REF #{booking._id.slice(-8).toUpperCase()}
              </p>
            </div>
            <StatusBadge status={booking.paymentStatus} />
          </div>

          {/* Parties Mini Row */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Renter
              </span>
              <p className="font-semibold text-foreground truncate">
                {booking.customerName}
              </p>
              <p className="text-muted-foreground font-mono-num text-[11px] truncate">
                {booking.customerEmail}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-muted border border-border">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Equipment Owner
              </span>
              <p className="font-semibold text-foreground truncate">
                {booking.ownerName || "Equipment Owner"}
              </p>
              <p className="text-muted-foreground font-mono-num text-[11px] truncate">
                {booking.ownerEmail || "owner@rentara.io"}
              </p>
            </div>
          </div>

          {/* Itemized Line */}
          <div className="space-y-2.5 border-b border-border pb-4">
            <div className="grid grid-cols-[1.5fr_1fr_0.4fr_0.7fr] gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <span>Asset</span>
              <span>Window</span>
              <span>Qty</span>
              <span className="text-right">Total</span>
            </div>
            <div className="grid grid-cols-[1.5fr_1fr_0.4fr_0.7fr] gap-2 text-xs items-center">
              <span className="font-semibold text-foreground truncate">
                {booking.equipmentName}
              </span>
              <span className="text-muted-foreground font-mono-num">
                {start}–{end} ({rentalDays}d)
              </span>
              <span className="font-mono-num text-foreground">
                ×{booking.quantity}
              </span>
              <span className="font-mono-num font-bold text-foreground text-right">
                ${Number(booking.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Breakdown */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono-num font-semibold text-foreground">
                ${Number(booking.totalAmount).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Escrow Security Hold</span>
              <span className="font-mono-num font-semibold text-foreground">
                $0.00
              </span>
            </div>
          </div>

          {/* Total Paid Box */}
          <div className="rounded-xl bg-muted border border-border px-4 py-3.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Total Settled (USD)
            </span>
            <span className="text-xl font-extrabold font-mono-num text-primary">
              ${Number(booking.totalAmount).toFixed(2)}
            </span>
          </div>

          {/* Verification Note */}
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Payment verified via Stripe Escrow</span>
          </div>

          {/* Print Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center justify-center gap-2 print:hidden"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
