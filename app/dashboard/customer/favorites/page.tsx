"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import EquipmentCard from "@/components/EquipmentCard";
import Loader from "@/components/Loader";
import type { Equipment } from "@/types";
import { Heart, ArrowUpRight } from "lucide-react";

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

  const handleFavoriteChange = (equipmentId: string, favorited: boolean) => {
    if (!favorited) {
      setFavorites((prev) => prev.filter((item) => item._id !== equipmentId));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Shortlist
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Saved Favorites
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Shortlisted industrial equipment ready for fast escrow checkout
          </p>
        </div>

        <Link
          href="/equipment"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          <span>Explore Catalog</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading your saved equipment..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load favorites: {error}</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded-xl bg-card border border-border p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl r-primary-soft flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-foreground">
            No saved favorites yet
          </p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Heart any item in the Equipment Catalog to bookmark it here for fast booking.
          </p>
          <div className="pt-2">
            <Link
              href="/equipment"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90"
            >
              Browse Equipment
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((item) => (
            <EquipmentCard
              key={item._id}
              item={item}
              initialFavorited={true}
              onFavoriteChange={handleFavoriteChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
