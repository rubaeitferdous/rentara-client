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
      aria-label="Stripe Escrow Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg rounded-2xl bg-card border border-border text-foreground shadow-2xl overflow-hidden my-8 z-10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-foreground">
            Stripe Escrow Checkout
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground cursor-pointer p-1"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-secondary border border-border text-xs space-y-1">
          <div className="font-bold text-sm text-foreground">{equipment.name}</div>
          <div className="text-muted-foreground font-mono-num">
            {diffDays} day{diffDays === 1 ? "" : "s"} · {quantity} unit
            {quantity > 1 ? "s" : ""} · ${equipment.price}/
            {equipment.rentalType.toLowerCase()}
          </div>
          <div className="font-mono-num text-base font-extrabold text-primary pt-1">
            Total: ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
          </div>
        </div>

        {validationError && (
          <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleConfirmBooking} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Start Date *</label>
              <input
                type="date"
                required
                min={todayStr}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value > endDate) setEndDate(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs font-mono-num text-foreground"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">End Date *</label>
              <input
                type="date"
                required
                min={startDate || todayStr}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs font-mono-num text-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Units *</label>
              <input
                type="number"
                required
                min={1}
                max={equipment.availableQuantity}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs font-mono-num text-foreground"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Contact Phone *</label>
              <input
                type="tel"
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="+880 1700-000000"
                className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs font-mono-num text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">
              Jobsite Delivery Address *
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Plot 42, Block D, Bashundhara R/A, Dhaka"
              className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">
              Operator / Logistics Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate pass instructions, delivery hours..."
              className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs text-foreground"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || totalAmount <= 0}
            className="w-full py-3 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-xs font-bold transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Redirecting to Stripe...</span>
              </>
            ) : (
              <span>Authorize Escrow Payment →</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
