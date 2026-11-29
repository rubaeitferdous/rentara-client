"use client";

import { useState } from "react";
import Link from "next/link";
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
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Booking, Paged } from "@/types";

export default function OwnerRentalsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi<Paged<Booking>>(
    `/bookings/owner?page=${page}&limit=10`
  );
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);

  const bookings = data?.items || [];
  const totalPages = data?.totalPages || 1;

  const handleCompleteOrder = async (booking: Booking) => {
    const result = await Swal.fire({
      title: "Mark rental as completed?",
      text: `Confirm that equipment "${booking.equipmentName}" has been safely returned by ${booking.customerName}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#1D4ED8",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, mark completed",
      cancelButtonText: "Not yet",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/bookings/${booking._id}/complete`, { method: "PATCH" });
      toast.success("Order marked as completed!");
      reload();
    } catch (err: any) {
      console.error("Order completion error:", err);
      toast.error(err.message || "Failed to mark order completed.");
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
        <div className="flex items-center gap-3 min-w-[180px]">
          <div className="w-9 h-9 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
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
          <Link
            href={`/equipment/${b.equipmentId}`}
            className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
          >
            {b.equipmentName}
          </Link>
        </div>
      ),
    },
    {
      header: "Renter",
      render: (b) => (
        <div>
          <p className="font-semibold text-foreground">{b.customerName}</p>
          <p className="text-[11px] font-mono-num text-muted-foreground">
            {b.customerEmail}
          </p>
        </div>
      ),
    },
    {
      header: "Window",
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
      header: "Payout",
      render: (b) => (
        <span className="font-mono-num font-bold text-emerald-500 whitespace-nowrap">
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
              onClick={() => handleCompleteOrder(b)}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
          Order Fulfillment
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Incoming Rental Orders
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Fulfillment ledger for customer bookings on your listed equipment fleet
        </p>
      </div>

      {loading ? (
        <Loader message="Loading rental orders..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load orders: {error}</p>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={bookings}
            emptyMessage="No rental orders have been placed on your equipment yet."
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
