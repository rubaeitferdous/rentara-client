"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { calcAmount } from "@/lib/pricing";
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Equipment } from "@/types";
import BookingModal from "@/components/BookingModal";
import Loader from "@/components/Loader";
import { ArrowLeft, AlertCircle, Mail, ShieldCheck } from "lucide-react";

interface EquipmentDetailsProps {
  id: string;
  userRole: string;
}

export default function EquipmentDetails({ id, userRole }: EquipmentDetailsProps) {
  const { data: item, loading, error } = useApi<Equipment>(`/equipment/${id}`);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>("");

  const todayStr = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [quantity, setQuantity] = useState(1);

  const canBook = userRole === "customer" || userRole === "admin";

  useEffect(() => {
    if (item) {
      setImgSrc(item.image || getCategoryFallbackImage(item.category));
    }
  }, [item]);

  useEffect(() => {
    if (!canBook || !id) return;

    api<{ favorited: boolean }>(`/favorites/check/${id}`)
      .then((res) => setIsFavorited(Boolean(res.favorited)))
      .catch((err) => console.warn("Favorite check error:", err.message));
  }, [id, canBook]);

  const handleToggleFavorite = async () => {
    if (!canBook) {
      toast.error(
        "Only customer or administrator accounts can save items to favorites."
      );
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorited) {
        await api(`/favorites/${id}`, { method: "DELETE" });
        setIsFavorited(false);
        toast.success("Removed from your favorites.");
      } else {
        await api("/favorites", {
          method: "POST",
          body: JSON.stringify({ equipmentId: id }),
        });
        setIsFavorited(true);
        toast.success("Saved to your favorites!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update favorites.");
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Loading Equipment Specifications..." />;
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground">
          Equipment Not Available
        </h2>
        <p className="text-sm text-muted-foreground">
          {error || "This listing could not be found."}
        </p>
        <Link
          href="/equipment"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const fallbackImg = getCategoryFallbackImage(item.category);
  const isAvailable = item.availableQuantity > 0;
  const shortCategory = item.category
    .replace(" Equipment", "")
    .replace(" & Transportation", "");

  const startD = new Date(startDate);
  const endD = new Date(endDate);
  const diffDays =
    !isNaN(startD.getTime()) && !isNaN(endD.getTime()) && endD >= startD
      ? Math.floor((endD.getTime() - startD.getTime()) / (1000 * 60 * 60 * 24)) + 1
      : 1;

  const estimatedTotal = calcAmount(
    item.rentalType,
    item.price,
    startDate,
    endDate,
    quantity
  );

  // Equivalent multi-horizon reference tiers
  const dailyRef =
    item.rentalType === "Daily"
      ? item.price
      : item.rentalType === "Weekly"
        ? Math.round(item.price / 7)
        : Math.round(item.price / 30);
  const weeklyRef =
    item.rentalType === "Weekly" ? item.price : Math.round(dailyRef * 6);
  const monthlyRef =
    item.rentalType === "Monthly" ? item.price : Math.round(dailyRef * 22);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      <Link
        href="/equipment"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back to Catalog
      </Link>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl overflow-hidden border border-border bg-slate-900">
            <img
              src={imgSrc || fallbackImg}
              alt={item.name}
              onError={() => {
                if (imgSrc !== fallbackImg) setImgSrc(fallbackImg);
              }}
              className="w-full h-72 sm:h-80 object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold r-primary-soft">
                {shortCategory}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold r-volt-soft">
                Stripe Escrow Protected
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono-num ${
                  isAvailable
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                }`}
              >
                {isAvailable
                  ? `${item.availableQuantity} In Stock`
                  : "Rented Out"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {item.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {item.location} · Verified Owner:{" "}
              <strong className="text-foreground">
                {item.ownerName || "Fleet Partner"}
              </strong>{" "}
              ·{" "}
              <span className="font-mono-num">
                {item.rentalType} Basis
              </span>
            </p>
          </div>

          {/* Technical Specifications & Compliance */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary mb-3 font-mono-num">
              Technical Specifications &amp; Compliance
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Brand</span>
                <strong className="font-mono-num text-foreground">
                  {item.brand || "Industrial"}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Model</span>
                <strong className="font-mono-num text-foreground">
                  {item.model || "Standard"}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Safety / Condition</span>
                <strong className="font-mono-num text-emerald-600 dark:text-emerald-400">
                  {item.condition || "Excellent"}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Billing Cycle</span>
                <strong className="font-mono-num text-foreground">
                  {item.rentalType}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Fleet Stock</span>
                <strong className="font-mono-num text-foreground">
                  {item.availableQuantity} units
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-muted-foreground block">Depot Hub</span>
                <strong className="font-mono-num text-foreground truncate block">
                  {item.location}
                </strong>
              </div>
            </div>
          </div>

          {/* Description & Terms */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2 font-mono-num">
                Operational Description
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            {item.terms && (
              <div className="pt-4 border-t border-border">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 font-mono-num">
                  Rental Terms &amp; Conditions
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                  {item.terms}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Multi-Horizon Pricing & Owner Card */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-foreground">
                Multi-Horizon Pricing
              </h2>
              <span className="text-[11px] font-mono-num text-primary font-bold">
                ACTIVE: {item.rentalType.toUpperCase()}
              </span>
            </div>

            {/* Horizon Reference Grid */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "Daily", lbl: "Daily", val: dailyRef },
                { key: "Weekly", lbl: "Weekly", val: weeklyRef },
                { key: "Monthly", lbl: "Monthly", val: monthlyRef },
              ].map((tier) => {
                const isActive = item.rentalType === tier.key;
                return (
                  <div
                    key={tier.key}
                    className={`p-3 rounded-xl border text-left transition ${
                      isActive
                        ? "r-primary-soft border-primary"
                        : "bg-secondary border-border"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase block">
                      {tier.lbl}
                    </span>
                    <span className="font-mono-num font-extrabold text-base text-foreground">
                      ${tier.val}
                    </span>
                  </div>
                );
              })}
            </div>

            {canBook ? (
              <>
                {/* Dates & Quantity */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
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
                    <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      min={startDate || todayStr}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs font-mono-num text-foreground"
                    />
                  </div>
                </div>

                {/* Units Stepper */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                  <span className="text-xs font-semibold text-foreground">
                    Units Required
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-7 h-7 rounded-lg bg-card border border-border font-bold text-foreground cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono-num font-bold text-sm text-foreground">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(Math.max(1, item.availableQuantity), q + 1)
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-card border border-border font-bold text-foreground cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Line Item Breakdown */}
                <div className="space-y-2 text-xs pt-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Subtotal ({diffDays} day{diffDays > 1 ? "s" : ""} ×{" "}
                      {quantity} unit{quantity > 1 ? "s" : ""})
                    </span>
                    <span className="font-mono-num font-semibold text-foreground">
                      ${estimatedTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Escrow Protection Fee
                    </span>
                    <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                      Included ($0.00)
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-border text-sm font-extrabold">
                    <span className="text-foreground">Total Escrow Checkout</span>
                    <span className="font-mono-num text-primary">
                      ${estimatedTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => setBookingModalOpen(true)}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                >
                  {isAvailable
                    ? "Reserve with Stripe Escrow"
                    : "Currently Unavailable"}
                </button>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  disabled={favLoading}
                  className="w-full py-2.5 rounded-xl bg-secondary border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  {isFavorited ? "Saved in Favorites ♥" : "Save to Favorites ♡"}
                </button>
              </>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-600 dark:text-amber-400 text-center">
                Viewing as {userRole.toUpperCase()}. Equipment booking and
                favorites are available to Customer and Administrator accounts.
              </div>
            )}
          </div>

          {/* Owner Identity Card */}
          <div className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                {item.ownerImage ? (
                  <img
                    src={item.ownerImage}
                    alt={item.ownerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  item.ownerName?.charAt(0).toUpperCase() || "O"
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-foreground truncate">
                    {item.ownerName || "Verified Owner"}
                  </p>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                </div>
                <p className="text-[11px] font-mono-num text-muted-foreground truncate">
                  {item.ownerEmail}
                </p>
              </div>
            </div>

            <a
              href={`mailto:${item.ownerEmail}?subject=${encodeURIComponent(
                `Inquiry regarding ${item.name} on Rentara`
              )}`}
              className="px-3 py-1.5 rounded-lg bg-secondary border border-border text-xs font-semibold text-foreground hover:bg-muted inline-flex items-center gap-1.5 shrink-0"
            >
              <Mail className="w-3.5 h-3.5 text-primary" />
              <span>Contact</span>
            </a>
          </div>
        </div>
      </div>

      {bookingModalOpen && (
        <BookingModal
          equipment={item}
          initialStartDate={startDate}
          initialEndDate={endDate}
          initialQuantity={quantity}
          onClose={() => setBookingModalOpen(false)}
        />
      )}
    </div>
  );
}
