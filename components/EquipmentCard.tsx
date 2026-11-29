"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import type { Equipment } from "@/types";
import { MapPin } from "lucide-react";

interface EquipmentCardProps {
  item: Equipment;
}

export default function EquipmentCard({ item }: EquipmentCardProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isAvailable = item.availableQuantity > 0;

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

  return (
    <div className="warm-card h-full flex flex-col justify-between p-3 group">
      <div>
        {/* Image Frame */}
        <div className="relative aspect-[292/190] w-full rounded-[14px] overflow-hidden bg-[#2F6B52]">
          <img
            src={
              item.image ||
              "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=800"
            }
            alt={item.name}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Top-left Signal Lime Category Badge */}
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#C8F03C] text-[#0F1E18]">
              {shortCategory}
            </span>
          </div>

          {/* Top-right Availability Badge (highlighted when rented out) */}
          {!isAvailable && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#FBE3E0] text-[#A52A1D]">
                Rented out
              </span>
            </div>
          )}
        </div>

        {/* Title & Location */}
        <div className="px-2 pt-4 pb-3 space-y-1">
          <h3 className="font-heading text-[17px] font-bold tracking-tight text-foreground line-clamp-1">
            {item.name}
          </h3>
          <p className="text-[13px] text-muted-foreground flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
            <span className="truncate">{item.location}</span>
          </p>
        </div>
      </div>

      {/* Divider + Price + Pill CTA */}
      <div className="px-2 pb-1">
        <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="font-heading text-[22px] font-bold text-foreground">
              ${item.price}
            </span>
            <span className="text-[13px] text-muted-foreground">
              / {item.rentalType?.toLowerCase() || "day"}
            </span>
          </div>

          <Link
            href={targetUrl}
            onClick={handleViewDetails}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#10161A] dark:bg-primary text-white dark:text-primary-foreground text-[13px] font-semibold hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}
