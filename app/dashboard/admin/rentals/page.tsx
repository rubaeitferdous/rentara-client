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
      header: "Transaction",
      render: (b) => (
        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-full border border-border bg-card text-xs font-semibold text-foreground">
          {b._id.slice(-4).toUpperCase()}
        </span>
      ),
    },
    {
      header: "Equipment",
      render: (b) => (
        <Link
          href={`/equipment/${b.equipmentId}`}
          className="text-sm font-medium text-foreground hover:text-primary transition-colors line-clamp-1"
        >
          {b.equipmentName}
        </Link>
      ),
    },
    {
      header: "Parties",
      render: (b) => (
        <span className="text-sm text-foreground whitespace-nowrap">
          R: {b.customerName?.split(" ")[0] || "Renter"} · O:{" "}
          {b.ownerName?.split(" ")[0] || "Owner"}
        </span>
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
      header: "Gross",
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
      header: "Action",
      className: "text-right",
      render: (b) => (
        <div className="text-right">
          <button
            type="button"
            onClick={() => setSelectedInvoice(b)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Receipt
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <p className="eyebrow-label">Financial &amp; Rental Ledger</p>
        <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
          Global ledger
        </h1>
      </div>

      {loading ? (
        <Loader message="Loading platform transaction ledger..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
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
