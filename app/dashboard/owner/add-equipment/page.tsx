"use client";

import Link from "next/link";
import EquipmentForm from "@/components/EquipmentForm";
import { ArrowLeft } from "lucide-react";

export default function AddEquipmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Fleet Management</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            Add equipment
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

      <EquipmentForm redirectTo="/dashboard/owner/my-equipment" />
    </div>
  );
}
