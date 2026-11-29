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
      confirmButtonColor: "#1F4D3A",
      cancelButtonColor: "#5F6B66",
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
              #{b._id.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Renter",
      render: (b) => (
        <div>
          <p className="text-sm font-medium text-foreground">{b.customerName}</p>
          <p className="text-xs text-muted-foreground">{b.customerEmail}</p>
        </div>
      ),
    },
    {
      header: "Duration",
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
      header: "Revenue",
      render: (b) => (
        <span className="text-sm font-medium text-foreground">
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
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Receipt
          </button>

          {b.bookingStatus === "confirmed" && (
            <button
              type="button"
              onClick={() => handleCompleteOrder(b)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#E3F3E8] hover:text-[#1E6B3F] hover:border-[#E3F3E8] text-foreground transition-colors cursor-pointer"
            >
              Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <p className="eyebrow-label">Order Fulfillment</p>
        <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
          Rental orders
        </h1>
      </div>

      {loading ? (
        <Loader message="Loading rental orders..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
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
