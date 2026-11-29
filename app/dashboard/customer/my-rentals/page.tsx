"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/dashboard/Pagination";
import InvoiceModal from "@/components/dashboard/InvoiceModal";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { Booking, Paged } from "@/types";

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
  const todayStr = new Date().toISOString().slice(0, 10);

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
      confirmButtonColor: "#C0392B",
      cancelButtonColor: "#5F6B66",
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
      header: "Equipment",
      render: (b) => (
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-[10px] overflow-hidden bg-muted shrink-0">
            {b.equipmentImage ? (
              <Image
                src={b.equipmentImage}
                alt={b.equipmentName}
                fill
                className="object-cover"
                sizes="44px"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#2F6B52] text-white text-xs font-bold">
                {b.equipmentName.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <Link
              href={`/equipment/${b.equipmentId}`}
              className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {b.equipmentName}
            </Link>
            <p className="text-xs text-muted-foreground">
              {b.ownerName || b.ownerEmail}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Rental window",
      render: (b) => {
        const start = formatDate(b.startDate, { day: "2-digit", month: "short" });
        const end = formatDate(b.endDate, { day: "2-digit", month: "short" });
        return (
          <span className="text-sm font-medium text-foreground whitespace-nowrap">
            {start} → {end}
          </span>
        );
      },
    },
    {
      header: "Total",
      render: (b) => (
        <span className="font-medium text-foreground text-sm">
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
      header: "Booked on",
      render: (b) => (
        <span className="text-sm text-foreground whitespace-nowrap">
          {formatDate(b.createdAt, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      render: (b) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setSelectedInvoice(b)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Receipt
          </button>

          {b.bookingStatus === "confirmed" && (
            <button
              type="button"
              onClick={() => handleCancelBooking(b)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#FBE3E0] hover:text-[#A52A1D] hover:border-[#FBE3E0] text-foreground transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Customer Dashboard</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            My rentals
          </h1>
        </div>

        <Link
          href="/equipment"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          Rent more gear
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {(
          [
            { id: "all", label: "All" },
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
              className={`px-5 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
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
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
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
