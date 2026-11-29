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
import { Plus } from "lucide-react";

export default function MyEquipmentPage() {
  const { data: initialData, loading, error } = useApi<Equipment[]>("/equipment/mine");
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);

  useEffect(() => {
    if (initialData) {
      setEquipmentList(initialData);
    }
  }, [initialData]);

  const handleDelete = async (id: string, name: string) => {
    const result = await Swal.fire({
      title: "Delete equipment?",
      text: `Are you sure you want to permanently delete "${name}"? This cannot be undone.`,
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
      await api(`/equipment/${id}`, { method: "DELETE" });
      setEquipmentList((prev) => prev.filter((item) => item._id !== id));
      toast.success("Equipment deleted successfully");
    } catch (err: any) {
      console.error("Delete equipment error:", err);
      toast.error(err.message || "Failed to delete equipment");
    }
  };

  const columns: Column<Equipment>[] = [
    {
      header: "Equipment",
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
              {item.category.replace(" Equipment", "")} · {item.location}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Daily Rate",
      render: (item) => (
        <span className="font-mono-num font-bold text-foreground whitespace-nowrap">
          ${Number(item.price).toLocaleString()}
          <span className="text-muted-foreground font-normal">
            /{item.rentalType.toLowerCase()}
          </span>
        </span>
      ),
    },
    {
      header: "Stock",
      render: (item) => (
        <span className="font-mono-num font-semibold text-foreground">
          {item.availableQuantity} unit{item.availableQuantity === 1 ? "" : "s"}
        </span>
      ),
    },
    {
      header: "Moderation",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: "Actions",
      className: "text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          {item.status === "approved" && (
            <Link
              href={`/equipment/${item._id}`}
              className="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors"
            >
              Inspect
            </Link>
          )}
          <Link
            href={`/dashboard/owner/equipment/${item._id}/edit`}
            className="px-2.5 py-1 rounded-lg r-primary-soft text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => handleDelete(item._id, item.name)}
            className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 transition-colors cursor-pointer"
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
            Fleet Inventory
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            My Equipment Fleet
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage pricing tiers, moderation status, and fleet stock levels
          </p>
        </div>

        <Link
          href="/dashboard/owner/add-equipment"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New Equipment
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading your equipment inventory..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load equipment: {error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={equipmentList}
          emptyMessage="You have not listed any equipment yet."
        />
      )}
    </div>
  );
}
