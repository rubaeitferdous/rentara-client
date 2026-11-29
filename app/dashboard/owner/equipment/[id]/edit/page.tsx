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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Fleet Management
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {item ? `Edit: ${item.name}` : "Edit Equipment"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Update pricing tiers, technical specs, and fleet availability
          </p>
        </div>

        <Link
          href="/dashboard/owner/my-equipment"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Fleet</span>
        </Link>
      </div>

      {loading ? (
        <Loader message="Loading equipment details..." />
      ) : error || !item ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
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
