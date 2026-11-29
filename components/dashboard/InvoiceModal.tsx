"use client";

import type { Booking } from "@/types";
import StatusBadge from "./StatusBadge";
import { formatDate, calculateRentalDays } from "@/lib/utils";
import { X, CheckCircle2 } from "lucide-react";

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
  const invoiceCode = booking._id.slice(-4).toUpperCase();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rental confirmation receipt"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A120E]/80 backdrop-blur-xs print:p-0 print:bg-white"
    >
      <div className="relative w-full max-w-[500px] bg-card border border-border rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none print:w-full">
        <div className="p-7 sm:p-9 overflow-y-auto space-y-6 text-foreground">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-heading text-[24px] sm:text-[26px] font-bold text-foreground leading-tight">
                Rental confirmation receipt
              </h2>
              <p className="text-[13px] text-muted-foreground">
                {booking.equipmentName}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-muted text-foreground flex items-center justify-center hover:bg-border transition-colors cursor-pointer shrink-0 print:hidden"
              aria-label="Close invoice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Invoice Reference & Status */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
            <p className="text-[13px] font-medium text-muted-foreground">
              Invoice #{invoiceCode} · {bookedDate}
            </p>
            <StatusBadge status={booking.paymentStatus} />
          </div>

          {/* Parties Mini Row */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                Renter
              </span>
              <p className="font-semibold text-foreground">{booking.customerName}</p>
              <p className="text-muted-foreground truncate">{booking.customerEmail}</p>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">
                Owner
              </span>
              <p className="font-semibold text-foreground">
                {booking.ownerName || "Equipment Owner"}
              </p>
              <p className="text-muted-foreground truncate">{booking.ownerEmail}</p>
            </div>
          </div>

          {/* Itemized Line */}
          <div className="space-y-3 border-b border-border pb-5">
            <div className="grid grid-cols-[1.5fr_1fr_0.5fr_0.7fr] gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <span>Equipment</span>
              <span>Window</span>
              <span>Qty</span>
              <span className="text-right">Total</span>
            </div>
            <div className="grid grid-cols-[1.5fr_1fr_0.5fr_0.7fr] gap-2 text-sm items-center">
              <span className="font-semibold text-foreground truncate">
                {booking.equipmentName}
              </span>
              <span className="text-foreground text-xs">
                {start}–{end} ({rentalDays}d)
              </span>
              <span className="text-foreground">{booking.quantity}</span>
              <span className="font-semibold text-foreground text-right">
                ${Number(booking.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Subtotal / Deposit */}
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold text-foreground">
                ${Number(booking.totalAmount).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Security deposit</span>
              <span className="font-semibold text-foreground">$0.00</span>
            </div>
          </div>

          {/* Total Paid Highlight Pill */}
          <div className="rounded-[14px] bg-muted px-4 py-4 flex items-center justify-between">
            <span className="text-[15px] font-bold text-foreground">Total paid</span>
            <span className="font-heading text-[22px] font-bold text-primary">
              ${Number(booking.totalAmount).toFixed(2)}
            </span>
          </div>

          {/* Verification Note */}
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#1E6B3F] dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Payment verified via Stripe</span>
          </div>

          {/* Print Pill Button */}
          <button
            type="button"
            onClick={handlePrint}
            className="w-full h-12 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer print:hidden"
          >
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
