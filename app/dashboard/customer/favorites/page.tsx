"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { Equipment } from "@/types";

interface FavoriteItem extends Equipment {
  favoritedAt?: string;
}

export default function FavoritesPage() {
  const { data: initialData, loading, error } = useApi<FavoriteItem[]>("/favorites");
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

  useEffect(() => {
    if (initialData) {
      setFavorites(initialData);
    }
  }, [initialData]);

  const handleRemove = async (equipmentId: string, name: string) => {
    const result = await Swal.fire({
      title: "Remove from saved?",
      text: `Are you sure you want to remove "${name}" from your saved favorites?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#1F4D3A",
      cancelButtonColor: "#5F6B66",
      confirmButtonText: "Yes, remove",
      cancelButtonText: "Keep",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/favorites/${equipmentId}`, { method: "DELETE" });
      setFavorites((prev) => prev.filter((item) => item._id !== equipmentId));
      toast.success("Removed from favorites");
    } catch (err: any) {
      console.error("Remove favorite failed:", err);
      toast.error(err.message || "Could not remove favorite");
    }
  };

  const columns: Column<FavoriteItem>[] = [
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
            <Link
              href={`/equipment/${item._id}`}
              className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {item.name}
            </Link>
            <p className="text-xs text-muted-foreground">{item.location}</p>
          </div>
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
          {item.availableQuantity > 0
            ? `${item.availableQuantity} unit${item.availableQuantity === 1 ? "" : "s"}`
            : "Unavailable"}
        </span>
      ),
    },
    {
      header: "Saved on",
      render: (item) => (
        <span className="text-sm text-foreground whitespace-nowrap">
          {formatDate(item.favoritedAt, {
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
      render: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Link
            href={`/equipment/${item._id}`}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors"
          >
            Rent now
          </Link>
          <button
            type="button"
            onClick={() => handleRemove(item._id, item.name)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#FBE3E0] hover:text-[#A52A1D] hover:border-[#FBE3E0] text-foreground transition-colors cursor-pointer"
          >
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Saved Catalog</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            Saved favorites
          </h1>
        </div>

        <Link
          href="/equipment"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          Explore equipment
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading your saved equipment..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load favorites: {error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={favorites}
          emptyMessage="You haven't saved any equipment to favorites yet."
        />
      )}
    </div>
  );
}
