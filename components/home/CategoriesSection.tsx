"use client";

import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { useApi } from "@/hooks/useApi";

export default function CategoriesSection() {
  const { data: stats } = useApi<Record<string, number>>(
    "/equipment/categories/stats",
    { requiresAuth: false, immediate: true }
  );

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-4 h-full">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-extrabold tracking-tight text-foreground">
          Browse by Industry Sector
        </h3>
        <span className="text-[11px] font-mono-num text-muted-foreground">
          6 SECTORS
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {CATEGORIES.map((cat) => {
          const count = stats?.[cat.name];
          const categoryUrl = `/equipment?category=${encodeURIComponent(cat.name)}`;

          return (
            <Link
              key={cat.name}
              href={categoryUrl}
              className="text-left p-4 rounded-xl bg-secondary border border-border hover:border-primary transition-colors group block"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                  {cat.shortLabel}
                </div>
                {count !== undefined && (
                  <span className="font-mono-num text-[11px] font-semibold text-muted-foreground">
                    {count} {count === 1 ? "unit" : "units"}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {cat.badge} fleet →
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
