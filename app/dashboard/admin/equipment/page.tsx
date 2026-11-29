"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Equipment } from "@/types";

export default function AdminEquipmentPage() {
  const { data: initialData, loading, error } = useApi<Equipment[]>(
    "/equipment/admin/all"
  );
  const [items, setItems] = useState<Equipment[]>([]);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  useEffect(() => {
    if (initialData) {
      setItems(initialData);
    }
  }, [initialData]);

  const handleStatusChange = async (
    equipmentId: string,
    equipmentName: string,
    newStatus: "approved" | "rejected"
  ) => {
    try {
      await api(`/equipment/${equipmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      setItems((prev) =>
        prev.map((it) =>
          it._id === equipmentId ? { ...it, status: newStatus } : it
        )
      );
      toast.success(
        newStatus === "approved"
          ? `Approved "${equipmentName}" for public discovery`
          : `Rejected "${equipmentName}" listing`
      );
    } catch (err: any) {
      console.error("Status update error:", err);
      toast.error(err.message || "Could not update status");
    }
  };

  const handleDelete = async (equipmentId: string, equipmentName: string) => {
    const result = await Swal.fire({
      title: "Delete equipment?",
      text: `Permanently delete "${equipmentName}"? All active associations and bookmarks will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#E11D48",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/equipment/${equipmentId}`, { method: "DELETE" });
      setItems((prev) => prev.filter((it) => it._id !== equipmentId));
      toast.success("Equipment deleted successfully");
    } catch (err: any) {
      console.error("Delete equipment error:", err);
      toast.error(err.message || "Failed to delete equipment");
    }
  };

  const filteredItems = items.filter((it) => {
    if (filter === "all") return true;
    return it.status === filter;
  });

  const pendingCount = items.filter((i) => i.status === "pending").length;

  const columns: Column<Equipment>[] = [
    {
      header: "Asset",
      render: (item) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
            <img
              src={item.image || getCategoryFallbackImage(item.category)}
              alt={item.name}
              onError={(e) => {
                const fallback = getCategoryFallbackImage(item.category);
                if (!e.currentTarget.src.endsWith(fallback)) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-foreground line-clamp-1">{item.name}</p>
            <p className="text-[11px] text-muted-foreground">
              {item.category.replace(" Equipment", "")}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Owner",
      render: (item) => (
        <div>
          <p className="font-semibold text-foreground">
            {item.ownerName || "Owner"}
          </p>
          <p className="text-[11px] font-mono-num text-muted-foreground">
            {item.ownerEmail}
          </p>
        </div>
      ),
    },
    {
      header: "Rate",
      render: (item) => (
        <span className="font-mono-num font-bold text-foreground whitespace-nowrap">
          ${Number(item.price).toLocaleString()}
          <span className="text-muted-foreground font-normal">
            /{item.rentalType.charAt(0).toLowerCase()}
          </span>
        </span>
      ),
    },
    {
      header: "Stock",
      render: (item) => (
        <span className="font-mono-num font-semibold text-foreground">
          {item.availableQuantity}
        </span>
      ),
    },
    {
      header: "Status",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: "Moderation",
      className: "text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          {item.status !== "approved" && (
            <button
              type="button"
              onClick={() =>
                handleStatusChange(item._id, item.name, "approved")
              }
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Approve
            </button>
          )}

          {item.status !== "rejected" && (
            <button
              type="button"
              onClick={() =>
                handleStatusChange(item._id, item.name, "rejected")
              }
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Reject
            </button>
          )}

          <Link
            href={`/equipment/${item._id}`}
            className="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-[11px] font-semibold transition-colors"
          >
            Inspect
          </Link>

          <button
            type="button"
            onClick={() => handleDelete(item._id, item.name)}
            className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-semibold hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Catalog Moderation
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Catalog Moderation Queue
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Approve or reject owner-submitted equipment listings live
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground hover:bg-muted"
                }`}
              >
                <span>{tab}</span>
                {tab === "pending" && pendingCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-amber-400 text-slate-950">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <Loader message="Loading catalog for administrative review..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load equipment: {error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={filteredItems}
          emptyMessage="No equipment matches this moderation filter."
        />
      )}
    </div>
  );
}
