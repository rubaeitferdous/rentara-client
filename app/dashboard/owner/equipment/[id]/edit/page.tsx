"use client";

import { use } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import EquipmentForm from "@/components/EquipmentForm";
import Loader from "@/components/Loader";
import type { Equipment } from "@/types";
import { ArrowLeft } from "lucide-react";

interface EditEquipmentPageProps {
  params: Promise<{ id: string }>;
}

export default function EditEquipmentPage({ params }: EditEquipmentPageProps) {
  const { id } = use(params);
  const { data: item, loading, error } = useApi<Equipment>(`/equipment/${id}`);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Fleet Management</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            Edit equipment
          </h1>
        </div>

        <Link
          href="/dashboard/owner/my-equipment"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Equipment</span>
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading equipment details..." />
      ) : error || !item ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">
            Failed to load equipment: {error || "Item not found"}
          </p>
        </div>
      ) : (
        <EquipmentForm initial={item} redirectTo="/dashboard/owner/my-equipment" />
      )}
    </div>
  );
}
