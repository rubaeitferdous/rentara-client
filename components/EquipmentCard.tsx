"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Equipment } from "@/types";
import { Heart } from "lucide-react";

interface EquipmentCardProps {
  item: Equipment;
  initialFavorited?: boolean;
  onFavoriteChange?: (equipmentId: string, favorited: boolean) => void;
}

export default function EquipmentCard({
  item,
  initialFavorited = false,
  onFavoriteChange,
}: EquipmentCardProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [favBusy, setFavBusy] = useState(false);

  const fallbackImg = getCategoryFallbackImage(item.category);
  const [imgSrc, setImgSrc] = useState(item.image || fallbackImg);

  const isAvailable = item.availableQuantity > 0;
  const userRole = (session?.user as { role?: string } | undefined)?.role || "";
  const canFavorite = userRole === "customer" || userRole === "admin";

  const shortCategory = item.category
    .replace(" Equipment", "")
    .replace(" & Transportation", "");

  const targetUrl =
    !isPending && !session?.user
      ? `/login?callbackUrl=/equipment/${item._id}`
      : `/equipment/${item._id}`;

  const handleViewDetails = (e: React.MouseEvent) => {
    if (!isPending && !session?.user) {
      e.preventDefault();
      router.push(targetUrl);
    }
  };

  const handleFavoriteToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      router.push(`/login?callbackUrl=/equipment/${item._id}`);
      return;
    }

    if (!canFavorite) {
      toast.error("Favorites are available for Customer and Admin accounts.");
      return;
    }

    if (favBusy) return;
    setFavBusy(true);
    try {
      if (favorited) {
        await api(`/favorites/${item._id}`, { method: "DELETE" });
        setFavorited(false);
        toast.success("Removed from Favorites");
        onFavoriteChange?.(item._id, false);
      } else {
        await api("/favorites", {
          method: "POST",
          body: JSON.stringify({ equipmentId: item._id }),
        });
        setFavorited(true);
        toast.success("Saved to Favorites");
        onFavoriteChange?.(item._id, true);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update favorites");
    } finally {
      setFavBusy(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden flex flex-col group transition hover:shadow-lg h-full">
      {/* Media Container */}
      <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden shrink-0">
        <img
          src={imgSrc}
          alt={item.name}
          onError={() => {
            if (imgSrc !== fallbackImg) setImgSrc(fallbackImg);
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          loading="lazy"
        />

        {/* Category Pill */}
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-sm">
          {shortCategory}
        </span>

        {/* Quick Favorite Toggle Button */}
        <button
          type="button"
          onClick={handleFavoriteToggle}
          disabled={favBusy}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-slate-900 transition-colors cursor-pointer"
          title={favorited ? "Remove from Favorites" : "Save to Favorites"}
          aria-label={favorited ? "Remove from Favorites" : "Save to Favorites"}
        >
          <Heart
            className={`w-4 h-4 ${
              favorited ? "fill-rose-500 text-rose-500" : "text-white"
            }`}
          />
        </button>

        {/* Bottom Escrow / Availability Telemetry Pill */}
        {isAvailable ? (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F59E0B] text-[#0B1120]">
            ESCROW PROTECTED
          </span>
        ) : (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white">
            RENTED OUT
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-sm leading-snug text-foreground line-clamp-1">
              {item.name}
            </h3>
            <span className="text-[11px] font-mono-num font-semibold text-amber-500 shrink-0">
              {item.availableQuantity > 0
                ? `${item.availableQuantity} qty`
                : "0 qty"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {item.location} · {item.ownerName || "Verified Fleet"}
          </p>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-num font-bold text-base text-primary">
              ${item.price}
            </span>
            <span className="text-xs text-muted-foreground">
              {" "}
              / {item.rentalType?.toLowerCase() || "day"}
            </span>
          </div>

          <Link
            href={targetUrl}
            onClick={handleViewDetails}
            className="px-3 py-1.5 rounded-lg r-primary-soft text-xs font-semibold hover:opacity-85 transition-opacity shrink-0 cursor-pointer"
          >
            Inspect &amp; Book
          </Link>
        </div>
      </div>
    </div>
  );
}
