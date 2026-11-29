"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { calcAmount } from "@/lib/pricing";
import type { Equipment } from "@/types";
import { X, AlertCircle, Loader2 } from "lucide-react";

interface BookingModalProps {
  equipment: Equipment;
  onClose: () => void;
  initialStartDate?: string;
  initialEndDate?: string;
  initialQuantity?: number;
}

export default function BookingModal({
  equipment,
  onClose,
  initialStartDate,
  initialEndDate,
  initialQuantity = 1,
}: BookingModalProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(initialStartDate || todayStr);
  const [endDate, setEndDate] = useState(initialEndDate || todayStr);
  const [quantity, setQuantity] = useState(initialQuantity);
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  const totalAmount = calcAmount(
    equipment.rentalType,
    equipment.price,
    startDate,
    endDate,
    quantity
  );

  const startD = new Date(startDate);
  const endD = new Date(endDate);
  const diffDays =
    !isNaN(startD.getTime()) && !isNaN(endD.getTime()) && endD >= startD
      ? Math.floor((endD.getTime() - startD.getTime()) / (1000 * 60 * 60 * 24)) + 1
      : 0;

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setValidationError("");

    if (!startDate || !endDate || !contactNumber.trim() || !deliveryAddress.trim()) {
      setValidationError(
        "Please fill in all required fields (dates, contact, and address)."
      );
      return;
    }

    if (endDate < startDate) {
      setValidationError("Rental end date must be on or after the start date.");
      return;
    }

    if (quantity < 1 || quantity > equipment.availableQuantity) {
      setValidationError(
        `Quantity must be between 1 and ${equipment.availableQuantity}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await api<{ url: string; sessionId: string }>(
        "/payments/checkout",
        {
          method: "POST",
          body: JSON.stringify({
            equipmentId: equipment._id,
            startDate,
            endDate,
            quantity,
            contactNumber: contactNumber.trim(),
            deliveryAddress: deliveryAddress.trim(),
            notes: notes.trim(),
          }),
        },
        true
      );

      if (response.url) {
        toast.success("Redirecting to secure Stripe Checkout...");
        window.location.href = response.url;
      } else {
        throw new Error("Unable to create checkout session URL.");
      }
    } catch (err: any) {
      console.error("Booking checkout failed:", err);
      setValidationError(
        err.message || "Failed to initialize payment. Please try again."
      );
      toast.error(err.message || "Booking failed.");
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rental reservation"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0A120E]/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-[720px] bg-card border border-border p-6 sm:p-9 rounded-[28px] shadow-2xl my-8 z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="space-y-1">
            <h2 className="font-heading text-[26px] font-bold text-foreground">
              Rental reservation
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {equipment.name} · ${equipment.price} /{" "}
              {equipment.rentalType.toLowerCase()} · {equipment.availableQuantity} available
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-muted text-foreground flex items-center justify-center hover:bg-border transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {validationError && (
          <div className="mb-5 p-3.5 rounded-[12px] bg-[#FBE3E0] text-[#A52A1D] dark:bg-red-950/60 dark:text-red-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleConfirmBooking} className="space-y-5">
          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Start date *
              </label>
              <input
                type="date"
                required
                min={todayStr}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value > endDate) setEndDate(e.target.value);
                }}
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                End date *
              </label>
              <input
                type="date"
                required
                min={startDate || todayStr}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          {/* Quantity & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Units required *
              </label>
              <input
                type="number"
                required
                min={1}
                max={equipment.availableQuantity}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Contact phone *
              </label>
              <input
                type="tel"
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="+880 1700-000000"
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          {/* Delivery Address */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-foreground">
              Site delivery address *
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="e.g. Plot 42, Block D, Bashundhara R/A, Dhaka"
              className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-foreground">
              Special instructions (optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate pass, site operator notes, delivery hours..."
              className="w-full p-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {/* Summary Box */}
          <div className="rounded-[16px] bg-muted p-5 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {diffDays} {diffDays === 1 ? "day" : "days"} × {quantity} unit
                {quantity > 1 ? "s" : ""}
              </span>
              <span className="font-semibold text-foreground">
                ${totalAmount.toFixed(2)} + $0 deposit
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-bold text-foreground">Total due</span>
              <span className="font-heading text-[22px] font-bold text-primary">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={submitting || totalAmount <= 0}
            className="w-full h-[54px] rounded-full bg-primary text-primary-foreground text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing checkout...</span>
              </>
            ) : (
              <span>Confirm &amp; pay with Stripe</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
