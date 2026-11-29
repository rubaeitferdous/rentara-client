"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CATEGORY_NAMES } from "@/lib/constants";
import { ShieldCheck } from "lucide-react";

export default function Banner() {
  const router = useRouter();
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category && category !== "All") params.set("category", category);
    if (location.trim()) params.set("search", location.trim());
    const qs = params.toString();
    router.push(qs ? `/equipment?${qs}` : "/equipment");
  };

  return (
    <section className="pt-6 pb-8">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        {/* Deep Forest Rounded-36 Hero Card */}
        <div className="relative rounded-[28px] lg:rounded-[36px] bg-[#0F1E18] text-white p-6 sm:p-10 lg:p-12 overflow-hidden">
          {/* Main Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#C8F03C] text-[#0F1E18] text-xs font-semibold">
                Next-gen equipment rental marketplace
              </span>

              <h1 className="font-heading text-4xl sm:text-5xl xl:text-[64px] font-bold tracking-tight leading-[1.06]">
                <span className="block text-white">Rent the right gear.</span>
                <span className="block text-[#C8F03C]">Skip the ownership.</span>
              </h1>

              <p className="text-base sm:text-[17px] text-[#B8C7BF] max-w-xl leading-relaxed">
                Certified machinery, cinema kits, fleet vehicles and event sound, with
                real-time stock and Stripe-secured checkout.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/equipment"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#C8F03C] text-[#0F1E18] text-[15px] font-semibold hover:brightness-95 transition-all"
                >
                  Browse equipment
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-white/40 text-white text-[15px] font-semibold hover:bg-white/10 transition-colors"
                >
                  List your equipment
                </Link>
              </div>
            </motion.div>

            {/* Right Visual Showcase (Two Staggered Frames + Escrow Badge) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5 relative hidden sm:block"
            >
              <div className="relative flex items-start justify-end gap-5 pb-6">
                {/* Primary Frame */}
                <div className="w-[56%] aspect-[3/4] rounded-[28px] overflow-hidden bg-[#2F6B52] relative shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=900&q=80"
                    alt="Certified heavy construction equipment"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E18]/60 via-transparent to-transparent" />
                </div>

                {/* Secondary Offset Frame */}
                <div className="w-[44%] aspect-[4/5] mt-12 rounded-[28px] overflow-hidden bg-[#8A6A2F] relative shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"
                    alt="Pro cinema camera gear"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E18]/60 via-transparent to-transparent" />
                </div>

                {/* Floating Stripe Escrow Card */}
                <div className="absolute bottom-2 right-12 bg-white text-[#10161A] rounded-[18px] px-4 py-3.5 shadow-xl flex items-center gap-3.5 min-w-[248px]">
                  <div className="w-9 h-9 rounded-full bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight text-[#10161A]">
                      Stripe escrow
                    </p>
                    <p className="text-xs text-[#5F6B66]">
                      Funds held until dispatch
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Integrated Pill Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 bg-white text-[#10161A] rounded-3xl lg:rounded-full p-4 lg:p-3 lg:pl-8 shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_0.9fr_0.9fr_auto] gap-4 lg:gap-0 items-center"
          >
            {/* Category */}
            <div className="lg:pr-6 lg:border-r lg:border-[#E2E5DC]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5F6B66] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent text-[15px] font-medium text-[#10161A] focus:outline-none cursor-pointer"
              >
                <option value="All">All industries</option>
                {CATEGORY_NAMES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="lg:px-6 lg:border-r lg:border-[#E2E5DC]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5F6B66] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Anywhere in Bangladesh"
                className="w-full bg-transparent text-[15px] font-medium text-[#10161A] placeholder:text-[#10161A]/70 focus:outline-none"
              />
            </div>

            {/* Start Date */}
            <div className="lg:px-6 lg:border-r lg:border-[#E2E5DC]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5F6B66] mb-1">
                Start date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-transparent text-[14px] font-medium text-[#10161A] focus:outline-none"
              />
            </div>

            {/* End Date */}
            <div className="lg:px-6">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5F6B66] mb-1">
                End date
              </label>
              <input
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-transparent text-[14px] font-medium text-[#10161A] focus:outline-none"
              />
            </div>

            {/* Search Pill Button */}
            <button
              type="submit"
              className="w-full lg:w-auto px-9 py-4 rounded-full bg-[#1F4D3A] text-white text-[15px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {/* 4-Stat Strip Directly Below Hero */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 px-2 pt-2">
          <div>
            <p className="font-heading text-4xl sm:text-[44px] font-bold text-primary leading-none">
              6
            </p>
            <p className="text-sm text-muted-foreground mt-2">Industries covered</p>
          </div>
          <div>
            <p className="font-heading text-4xl sm:text-[44px] font-bold text-primary leading-none">
              0
            </p>
            <p className="text-sm text-muted-foreground mt-2">Hidden markups</p>
          </div>
          <div>
            <p className="font-heading text-4xl sm:text-[44px] font-bold text-primary leading-none">
              100%
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Escrow-secured payments
            </p>
          </div>
          <div>
            <p className="font-heading text-4xl sm:text-[44px] font-bold text-primary leading-none">
              0
            </p>
            <p className="text-sm text-muted-foreground mt-2">Double bookings</p>
          </div>
        </div>
      </div>
    </section>
  );
}
