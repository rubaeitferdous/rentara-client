"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useApi } from "@/hooks/useApi";
import type { Equipment } from "@/types";
import EquipmentCard from "@/components/EquipmentCard";

export default function FeaturedSection() {
  const { data: items, loading, error } = useApi<Equipment[]>(
    "/equipment/featured",
    { requiresAuth: false, immediate: true }
  );

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="eyebrow-label">Certified Top Picks</p>
            <h2 className="section-title">Featured equipment</h2>
          </div>

          <Link
            href="/equipment"
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-card border border-border text-sm font-semibold text-foreground hover:bg-muted transition-colors self-start sm:self-auto shrink-0"
          >
            View full inventory
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[20px] h-[340px] bg-card border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[20px] bg-card border border-border p-10 text-center space-y-2">
            <p className="text-sm text-destructive font-semibold">{error}</p>
            <p className="text-xs text-muted-foreground">
              Please verify the backend API connection.
            </p>
          </div>
        ) : !items || items.length === 0 ? (
          <div className="rounded-[20px] bg-card border border-border p-10 text-center text-muted-foreground text-sm">
            No featured equipment items found at this time.
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {items.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="h-full"
              >
                <EquipmentCard item={item} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
