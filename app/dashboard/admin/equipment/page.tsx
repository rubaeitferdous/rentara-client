"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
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
      confirmButtonColor: "#C0392B",
      cancelButtonColor: "#5F6B66",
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
      header: "Equipment",
      render: (item) => (
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-[10px] overflow-hidden bg-muted shrink-0">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                sizes="44px"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#2F6B52] text-white text-xs font-bold">
                {item.name.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-foreground line-clamp-1">{item.name}</p>
            <p className="text-xs text-muted-foreground">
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
          <p className="text-sm font-medium text-foreground">
            {item.ownerName || "Owner"}
          </p>
          <p className="text-xs text-muted-foreground">{item.ownerEmail}</p>
        </div>
      ),
    },
    {
      header: "Rental rate",
      render: (item) => (
        <span className="text-sm font-medium text-foreground">
          ${Number(item.price).toLocaleString()} / {item.rentalType.toLowerCase()}
        </span>
      ),
    },
    {
      header: "Stock",
      render: (item) => (
        <span className="text-sm font-medium text-foreground">
          {item.availableQuantity}
        </span>
      ),
    },
    {
      header: "Review status",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: "Moderation",
      className: "text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          {item.status !== "approved" && (
            <button
              type="button"
              onClick={() =>
                handleStatusChange(item._id, item.name, "approved")
              }
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#E3F3E8] hover:text-[#1E6B3F] hover:border-[#E3F3E8] text-foreground transition-colors cursor-pointer"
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
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#FBF0D5] hover:text-[#8A5A0B] hover:border-[#FBF0D5] text-foreground transition-colors cursor-pointer"
            >
              Reject
            </button>
          )}

          <Link
            href={`/equipment/${item._id}`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
          >
            Inspect
          </Link>

          <button
            type="button"
            onClick={() => handleDelete(item._id, item.name)}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#FBE3E0] hover:text-[#A52A1D] hover:border-[#FBE3E0] text-foreground transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Listing Governance</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            All equipment
          </h1>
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
                className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground hover:bg-muted"
                }`}
              >
                <span>{tab}</span>
                {tab === "pending" && pendingCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? "bg-[#C8F03C] text-[#0F1E18]"
                        : "bg-[#FBF0D5] text-[#8A5A0B]"
                    }`}
                  >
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
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load equipment: {error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={filteredItems}
          emptyMessage="No equipment listings match the selected moderation filter."
        />
      )}
    </div>
  );
}
