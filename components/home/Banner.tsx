"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Banner() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed
        ? `/equipment?search=${encodeURIComponent(trimmed)}`
        : "/equipment"
    );
  };

  return (
    <section className="relative bg-[#090D16] text-white overflow-hidden border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & Search */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] font-mono-num text-amber-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>STRIPE ESCROW PROTECTED · VERIFIED FLEETS</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              Rent Industrial &amp; Pro Gear{" "}
              <span className="text-blue-400">With Zero Friction.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Connect directly with verified owners across construction, cinema
              production, agriculture, and live events. Transparent daily,
              weekly, and monthly rates.
            </p>

            {/* Dark Carbon Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2 bg-[#111827] border border-slate-700 p-2 rounded-xl max-w-xl"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search excavators, ARRI cameras, tractors, lighting..."
                className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shrink-0 transition-colors cursor-pointer"
              >
                Search Catalog
              </button>
            </form>

            {/* Monospace Telemetry Stats */}
            <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-400 font-mono-num">
              <span>
                <strong className="text-white">12,480+</strong> Verified Units
              </span>
              <span>
                <strong className="text-white">100%</strong> Escrow Protected
              </span>
              <span>
                <strong className="text-white">4.95★</strong> Reciprocal Rating
              </span>
            </div>
          </motion.div>

          {/* Right Framed Fleet Showcase */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl relative bg-slate-900">
              <img
                src="/images/construction.jpg"
                alt="Industrial Excavator and Heavy Construction Fleet"
                className="w-full h-64 sm:h-80 object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md border border-slate-700 rounded-xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-num text-amber-400 font-bold">
                    FEATURED FLEET UNIT
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    CAT 308 CR Mini Excavator
                  </div>
                </div>
                <Link
                  href="/equipment?category=Construction+Equipment"
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shrink-0 transition-colors"
                >
                  $485/day →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
