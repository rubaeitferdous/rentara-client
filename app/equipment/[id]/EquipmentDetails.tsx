"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { calcAmount } from "@/lib/pricing";
import type { Equipment } from "@/types";
import BookingModal from "@/components/BookingModal";
import Loader from "@/components/Loader";
import {
  MapPin,
  Heart,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

interface EquipmentDetailsProps {
  id: string;
  userRole: string;
}

export default function EquipmentDetails({ id, userRole }: EquipmentDetailsProps) {
  const { data: item, loading, error } = useApi<Equipment>(`/equipment/${id}`);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [quantity, setQuantity] = useState(1);

  const canBook = userRole === "customer" || userRole === "admin";

  useEffect(() => {
    if (!canBook || !id) return;

    api<{ favorited: boolean }>(`/favorites/check/${id}`)
      .then((res) => setIsFavorited(Boolean(res.favorited)))
      .catch((err) => console.warn("Favorite check error:", err.message));
  }, [id, canBook]);

  const handleToggleFavorite = async () => {
    if (!canBook) {
      toast.error("Only customer or administrator accounts can save items to favorites.");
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
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Equipment Not Available
        </h2>
        <p className="text-sm text-muted-foreground">
          {error || "This listing could not be found."}
        </p>
        <Link
          href="/equipment"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to equipment</span>
        </Link>
      </div>
    );
  }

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

  const termsList = (item.terms || "")
    .split(/\n+|\.\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
        <Link href="/equipment" className="hover:text-foreground transition-colors">
          Equipment
        </Link>
        <span>/</span>
        <Link
          href={`/equipment?category=${encodeURIComponent(item.category)}`}
          className="hover:text-foreground transition-colors"
        >
          {shortCategory}
        </Link>
        <span>/</span>
        <span className="text-foreground truncate">{item.name}</span>
      </nav>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Media, Specs Grid, About, Terms */}
        <div className="lg:col-span-7 space-y-8">
          {/* Hero Visual */}
          <div className="relative aspect-[820/500] w-full rounded-[28px] overflow-hidden bg-[#2F6B52] border border-border">
            <img
              src={
                item.image ||
                "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=1200"
              }
              alt={item.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="w-full h-full object-cover"
            />

            <div className="absolute top-5 left-5">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C8F03C] text-[#0F1E18]">
                {shortCategory}
              </span>
            </div>

            {canBook && (
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favLoading}
                className={`absolute top-5 right-5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isFavorited
                    ? "bg-[#FBE3E0] text-[#A52A1D]"
                    : "bg-white/95 text-[#10161A] hover:bg-[#C8F03C] hover:text-[#0F1E18]"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isFavorited ? "fill-[#A52A1D]" : ""}`}
                />
                <span>{isFavorited ? "Saved" : "Save"}</span>
              </button>
            )}
          </div>

          {/* 3x2 Specification Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { label: "Brand", value: item.brand || "Industrial" },
              { label: "Model", value: item.model || "Standard" },
              { label: "Condition", value: item.condition || "Excellent" },
              { label: "Location", value: item.location },
              { label: "Rental Type", value: item.rentalType },
              {
                label: "Stock",
                value: `${item.availableQuantity} unit${item.availableQuantity === 1 ? "" : "s"}`,
              },
            ].map((spec) => (
              <div
                key={spec.label}
                className="rounded-[16px] bg-card border border-border p-4 space-y-1"
              >
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {spec.label}
                </span>
                <span className="block text-[15px] font-semibold text-foreground truncate">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>

          {/* About This Equipment */}
          <div className="space-y-3">
            <h2 className="font-heading text-[22px] font-bold text-foreground">
              About this equipment
            </h2>
            <p className="text-[15px] text-muted-foreground leading-relaxed whitespace-pre-line">
              {item.description}
            </p>
          </div>

          {/* Rental Terms & Conditions */}
          {termsList.length > 0 && (
            <div className="rounded-[24px] bg-card border border-border p-6 sm:p-7 space-y-4">
              <h3 className="font-heading text-lg font-bold text-foreground">
                Rental terms &amp; conditions
              </h3>
              <ul className="space-y-3">
                {termsList.map((term, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed"
                  >
                    <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Title, Booking Calculator Card, Owner Card */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Badges & Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C8F03C] text-[#0F1E18]">
                {shortCategory}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300">
                {item.condition || "Excellent"}
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-[38px] font-bold tracking-tight text-foreground leading-tight">
              {item.name}
            </h1>

            <p className="text-sm text-muted-foreground">
              {[item.brand, item.model].filter(Boolean).join(" · ") ||
                "Verified commercial & industrial grade equipment"}
            </p>

            <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{item.location}</span>
            </div>
          </div>

          {/* Booking Card */}
          <div className="rounded-[28px] bg-card border border-border p-7 space-y-6">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-1.5">
                <span className="font-heading text-[40px] font-bold text-foreground leading-none">
                  ${item.price}
                </span>
                <span className="text-[15px] text-muted-foreground">
                  / {item.rentalType.toLowerCase()}
                </span>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isAvailable
                    ? "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-[#FBE3E0] text-[#A52A1D] dark:bg-red-950/60 dark:text-red-300"
                }`}
              >
                {isAvailable
                  ? `${item.availableQuantity} in stock`
                  : "Rented out"}
              </span>
            </div>

            {canBook ? (
              <>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-foreground">
                        Start date
                      </label>
                      <input
                        type="date"
                        min={todayStr}
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          if (e.target.value > endDate) setEndDate(e.target.value);
                        }}
                        className="w-full h-11 px-3 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-foreground">
                        End date
                      </label>
                      <input
                        type="date"
                        min={startDate || todayStr}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full h-11 px-3 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-foreground">
                      Units required
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, item.availableQuantity)}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(
                          Math.min(
                            Math.max(1, parseInt(e.target.value, 10) || 1),
                            Math.max(1, item.availableQuantity)
                          )
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </div>

                {/* Live Cost Breakdown */}
                <div className="space-y-2.5 text-sm pt-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      ${item.price} × {diffDays} {diffDays === 1 ? "day" : "days"} ({quantity} unit
                      {quantity > 1 ? "s" : ""})
                    </span>
                    <span className="font-semibold text-foreground">
                      ${estimatedTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Security deposit</span>
                    <span className="font-semibold text-foreground">$0.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Platform fee</span>
                    <span className="font-semibold text-foreground">$0.00</span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 flex items-center justify-between">
                  <span className="text-base font-bold text-foreground">Total</span>
                  <span className="font-heading text-[22px] font-bold text-primary">
                    ${estimatedTotal.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setBookingModalOpen(true)}
                    className="w-full h-[52px] rounded-full bg-primary text-primary-foreground text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                  >
                    {isAvailable ? "Reserve & pay with Stripe" : "Currently unavailable"}
                  </button>
                  <p className="text-center text-xs text-muted-foreground">
                    Stripe escrow protected · instant availability check
                  </p>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-2xl bg-[#FBF0D5] text-[#8A5A0B] dark:bg-amber-950/50 dark:text-amber-300 text-xs font-semibold text-center">
                Viewing as {userRole.toUpperCase()}. Equipment booking and favorites are enabled
                for Customer and Administrator accounts.
              </div>
            )}
          </div>

          {/* Owner Card */}
          <div className="rounded-[24px] bg-card border border-border p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-full overflow-hidden bg-[#8A6A2F] text-white flex items-center justify-center font-heading font-bold text-lg shrink-0">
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
                  <p className="text-[17px] font-bold text-foreground truncate">
                    {item.ownerName || "Equipment Owner"}
                  </p>
                  <p className="text-[13px] text-muted-foreground truncate">
                    Verified owner · {item.ownerEmail}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified
              </span>
            </div>

            <a
              href={`mailto:${item.ownerEmail}?subject=${encodeURIComponent(
                `Inquiry regarding ${item.name} on Rentara`
              )}`}
              className="w-full h-11 rounded-full border border-border bg-card hover:bg-muted text-foreground text-sm font-semibold flex items-center justify-center transition-colors"
            >
              Contact owner
            </a>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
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
