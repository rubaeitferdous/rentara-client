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
      confirmButtonColor: "#C0392B",
      cancelButtonColor: "#5F6B66",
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
      header: "Location",
      render: (item) => (
        <span className="text-sm text-foreground">{item.location}</span>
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
      header: "Status",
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
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
            >
              View
            </Link>
          )}
          <Link
            href={`/dashboard/owner/equipment/${item._id}/edit`}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
          >
            Edit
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
          <p className="eyebrow-label">Fleet Management</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            My equipment
          </h1>
        </div>

        <Link
          href="/dashboard/owner/add-equipment"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          Add equipment
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading your equipment inventory..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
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
