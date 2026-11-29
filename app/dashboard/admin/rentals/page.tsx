"use client";

import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Pagination from "@/components/dashboard/Pagination";
import InvoiceModal from "@/components/dashboard/InvoiceModal";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { Booking, Paged } from "@/types";

export default function AdminRentalsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApi<Paged<Booking>>(
    `/bookings/admin?page=${page}&limit=10`
  );
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);

  const bookings = data?.items || [];
  const totalPages = data?.totalPages || 1;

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
      header: "Renter",
      render: (b) => (
        <span className="font-semibold text-foreground whitespace-nowrap">
          {b.customerName || "Renter"}
        </span>
      ),
    },
    {
      header: "Owner",
      render: (b) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {b.ownerName || "Owner"}
        </span>
      ),
    },
    {
      header: "Equipment",
      render: (b) => (
        <Link
          href={`/equipment/${b.equipmentId}`}
          className="font-medium text-foreground hover:text-primary transition-colors line-clamp-1"
        >
          {b.equipmentName}
        </Link>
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
      header: "Receipt",
      className: "text-right",
      render: (b) => (
        <div className="text-right">
          <button
            type="button"
            onClick={() => setSelectedInvoice(b)}
            className="px-2.5 py-1 rounded-lg r-primary-soft text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Invoice
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
          Financial Ledger
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Global Rentals Ledger
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Platform-wide audit log of all Stripe escrow rental transactions
        </p>
      </div>

      {loading ? (
        <Loader message="Loading platform transaction ledger..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load rentals: {error}</p>
        </div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={bookings}
            emptyMessage="No rental records exist across the platform yet."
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
