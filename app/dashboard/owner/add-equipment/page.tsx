"use client";

import Link from "next/link";
import EquipmentForm from "@/components/EquipmentForm";
import { ArrowLeft } from "lucide-react";

export default function AddEquipmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Fleet Onboarding
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Add New Equipment
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Validated listing form with ImgBB upload &amp; multi-horizon pricing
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

      <EquipmentForm redirectTo="/dashboard/owner/my-equipment" />
    </div>
  );
}
