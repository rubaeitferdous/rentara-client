"use client";

import { useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/dashboard/Pagination";
import InvoiceModal from "@/components/dashboard/InvoiceModal";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Booking, Paged } from "@/types";
import { Receipt, ShieldCheck, DollarSign, CheckCircle2, Plus } from "lucide-react";

export default function MyRentalsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "upcoming" | "active" | "completed"
  >("all");
  const { data, loading, error, reload } = useApi<Paged<Booking>>(
    `/bookings/my?page=${page}&limit=8`
  );
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);

  const rawBookings = data?.items || [];
  const totalPages = data?.totalPages || 1;
  const totalCount = data?.total ?? rawBookings.length;
  const todayStr = new Date().toISOString().slice(0, 10);

  const confirmedCount = rawBookings.filter(
    (b) => b.bookingStatus === "confirmed"
  ).length;
  const completedCount = rawBookings.filter(
    (b) => b.bookingStatus === "completed"
  ).length;
  const pageSpent = rawBookings
    .filter((b) => b.bookingStatus !== "cancelled")
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  const bookings = rawBookings.filter((b) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "completed") return b.bookingStatus === "completed";
    if (statusFilter === "upcoming") {
      return b.bookingStatus === "confirmed" && b.startDate > todayStr;
    }
    if (statusFilter === "active") {
      return b.bookingStatus === "confirmed" && b.startDate <= todayStr;
    }
    return true;
  });

  const handleCancelBooking = async (booking: Booking) => {
    const result = await Swal.fire({
      title: "Cancel rental reservation?",
      text: `Are you sure you want to cancel your rental of "${booking.equipmentName}"?`,
      icon: "warning",
      input: "text",
      inputPlaceholder: "Optional reason for cancellation...",
      showCancelButton: true,
      confirmButtonColor: "#E11D48",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, cancel booking",
      cancelButtonText: "Keep active",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/bookings/${booking._id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({
          reason: result.value || "Customer cancellation",
        }),
      });
      toast.success("Rental booking cancelled.");
      reload();
    } catch (err: any) {
      console.error("Cancellation error:", err);
      toast.error(err.message || "Failed to cancel booking.");
    }
  };

  const columns: Column<Booking>[] = [
    {
      header: "Order ID",
      render: (b) => (
        <span className="font-mono-num font-bold text-foreground whitespace-nowrap">
          RNT-{b._id.slice(-4).toUpperCase()}
        </span>
      ),
    },
    {
      header: "Equipment",
      render: (b) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
            <img
              src={b.equipmentImage || getCategoryFallbackImage()}
              alt={b.equipmentName}
              onError={(e) => {
                const fallback = getCategoryFallbackImage();
                if (!e.currentTarget.src.endsWith(fallback)) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <Link
              href={`/equipment/${b.equipmentId}`}
              className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {b.equipmentName}
            </Link>
            <p className="text-[11px] text-muted-foreground truncate">
              {b.ownerName || b.ownerEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Rental Window",
      render: (b) => {
        const start = formatDate(b.startDate, { day: "2-digit", month: "short" });
        const end = formatDate(b.endDate, { day: "2-digit", month: "short" });
        return (
          <span className="font-mono-num text-muted-foreground whitespace-nowrap">
            {start} → {end}
          </span>
        );
      },
    },
    {
      header: "Total",
      render: (b) => (
        <span className="font-mono-num font-bold text-foreground whitespace-nowrap">
          ${Number(b.totalAmount).toLocaleString()}
        </span>
      ),
    },
    {
      header: "Payment",
      render: (b) => <StatusBadge status={b.paymentStatus} />,
    },
    {
      header: "Status",
      render: (b) => <StatusBadge status={b.bookingStatus} />,
    },
    {
      header: "Actions",
      className: "text-right",
      render: (b) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setSelectedInvoice(b)}
            className="px-2.5 py-1 rounded-lg r-primary-soft text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Invoice
          </button>

          {b.bookingStatus === "confirmed" && (
            <button
              type="button"
              onClick={() => handleCancelBooking(b)}
              className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Customer Portal
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            My Rentals Ledger
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Active bookings, escrow protection, and instant Stripe invoices
          </p>
        </div>

        <Link
          href="/equipment"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Rent Equipment
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Total Bookings"
          value={totalCount}
          icon={<Receipt className="w-4 h-4" />}
        />
        <StatCard
          label="Active Escrow Bookings"
          value={confirmedCount}
          tone="amber"
          icon={<ShieldCheck className="w-4 h-4" />}
        />
        <StatCard
          label="Total Spent"
          value={`$${pageSpent.toLocaleString()}`}
          tone="primary"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Completed Returns"
          value={completedCount}
          tone="emerald"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: "All Bookings" },
            { id: "upcoming", label: "Upcoming" },
            { id: "active", label: "Active" },
            { id: "completed", label: "Completed" },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-foreground hover:bg-muted"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      {loading ? (
        <Loader message="Loading your rental history..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load rentals: {error}</p>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={bookings}
            emptyMessage="No rentals match the selected view."
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(newPage) => setPage(newPage)}
          />
        </>
      )}

      <InvoiceModal
        booking={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
