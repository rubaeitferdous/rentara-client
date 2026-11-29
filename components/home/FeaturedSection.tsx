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
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Inspected &amp; Ready
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground mt-0.5">
              Featured Verified Equipment
            </h2>
          </div>

          <Link
            href="/equipment"
            className="text-xs font-bold text-primary hover:underline"
          >
            Explore All Catalog →
          </Link>
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-xl bg-card border border-border animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl bg-card border border-border p-8 text-center space-y-2">
            <p className="text-sm text-destructive font-semibold">{error}</p>
            <p className="text-xs text-muted-foreground">
              Please verify the backend API service is online.
            </p>
          </div>
        ) : !items || items.length === 0 ? (
          <div className="rounded-xl bg-card border border-border p-8 text-center text-muted-foreground text-sm">
            No featured equipment items found at this time.
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {items.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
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
