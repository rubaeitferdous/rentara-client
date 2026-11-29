"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CATEGORIES } from "@/lib/constants";
import { useApi } from "@/hooks/useApi";
import {
  HardHat,
  Camera,
  Truck,
  Tractor,
  Laptop,
  Speaker,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  HardHat,
  Camera,
  Truck,
  Tractor,
  Laptop,
  Speaker,
};

export default function CategoriesSection() {
  const { data: stats } = useApi<Record<string, number>>(
    "/equipment/categories/stats",
    { requiresAuth: false, immediate: true }
  );

  return (
    <section className="py-16 md:py-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Left-Aligned Header */}
        <div className="space-y-2">
          <p className="eyebrow-label">Industrial Diversity</p>
          <h2 className="section-title">Explore by industry</h2>
        </div>

        {/* 3x2 Categories Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.06 },
            },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {CATEGORIES.map((cat, idx) => {
            const Icon = ICON_MAP[cat.icon] || HardHat;
            const categoryUrl = `/equipment?category=${encodeURIComponent(cat.name)}`;
            const count = stats?.[cat.name];
            const isLime = idx % 2 === 0;

            return (
              <motion.div
                key={cat.name}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                }}
              >
                <Link
                  href={categoryUrl}
                  className="warm-card rounded-[24px] p-6 block h-full group"
                >
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                        isLime
                          ? "bg-[#C8F03C] text-[#0F1E18]"
                          : "bg-[#E3EDE7] text-[#1F4D3A] dark:bg-[#1A2D25] dark:text-[#C8F03C]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>

                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#ECEEE8] text-[#46514C] dark:bg-muted dark:text-muted-foreground">
                      {count !== undefined
                        ? `${count} Unit${count === 1 ? "" : "s"}`
                        : cat.badge}
                    </span>
                  </div>

                  <h3 className="font-heading text-[19px] font-bold text-foreground mb-1.5 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    {cat.description}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
