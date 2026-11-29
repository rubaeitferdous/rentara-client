"use client";

import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
import { getCategoryFallbackImage } from "@/lib/constants";
import type { Booking, OwnerAnalytics, Paged } from "@/types";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { DollarSign, Wrench, ClipboardList, CheckCircle2, Plus } from "lucide-react";

export default function OwnerDashboardPage() {
  const { data, loading, error } = useApi<OwnerAnalytics>("/analytics/owner");
  const { data: recentOrdersData } = useApi<Paged<Booking>>(
    "/bookings/owner?page=1&limit=4"
  );
  const [metric, setMetric] = useState<"earnings" | "bookings">("earnings");

  const monthlyData = data?.monthly?.length
    ? data.monthly
    : [
        { month: "Jan", earnings: 0, bookings: 0 },
        { month: "Feb", earnings: 0, bookings: 0 },
        { month: "Mar", earnings: 0, bookings: 0 },
      ];

  const recentOrders = recentOrdersData?.items?.slice(0, 4) || [];
  const maxVal = Math.max(
    ...monthlyData.map((m) => (metric === "earnings" ? m.earnings : m.bookings)),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Owner Fleet Portal
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Owner Fleet Overview
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monthly revenue, utilization velocity, and Stripe payout health
          </p>
        </div>

        <Link
          href="/dashboard/owner/add-equipment"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New Equipment
        </Link>
      </div>

      {loading ? (
        <Loader message="Synthesizing owner fleet telemetry..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to generate analytics: {error}</p>
        </div>
      ) : (
        <>
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard
              label="Gross Earnings"
              value={`$${(data?.totalEarnings ?? 0).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}`}
              hint="Cleared Stripe payouts"
              tone="primary"
              icon={<DollarSign className="w-4 h-4" />}
            />
            <StatCard
              label="Listed Fleet Units"
              value={data?.totalEquipment ?? 0}
              hint="Active owner catalog"
              icon={<Wrench className="w-4 h-4" />}
            />
            <StatCard
              label="Total Bookings"
              value={data?.totalBookings ?? 0}
              hint="Reservations received"
              tone="amber"
              icon={<ClipboardList className="w-4 h-4" />}
            />
            <StatCard
              label="Completed Rentals"
              value={data?.completedRentals ?? 0}
              hint="Returned & verified"
              tone="emerald"
              icon={<CheckCircle2 className="w-4 h-4" />}
            />
          </div>

          {/* Chart + Recent Orders Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            {/* Revenue & Activity Bar Chart Card */}
            <div className="rounded-xl bg-card border border-border p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Monthly Revenue &amp; Booking Volume
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Peak periods highlighted in Safety Volt
                  </p>
                </div>

                <div className="inline-flex rounded-lg p-1 bg-muted border border-border self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setMetric("earnings")}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      metric === "earnings"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Revenue ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetric("bookings")}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      metric === "bookings"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Bookings
                  </button>
                </div>
              </div>

              <div className="w-full h-64 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="currentColor"
                      className="opacity-10"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      stroke="currentColor"
                      className="text-xs opacity-60 font-mono-num"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="currentColor"
                      className="text-xs opacity-60 font-mono-num"
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={metric === "earnings"}
                      tickFormatter={(val) => (metric === "earnings" ? `$${val}` : `${val}`)}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(29, 78, 216, 0.08)" }}
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-xl bg-card border border-border p-3 shadow-lg text-xs space-y-1">
                              <p className="font-bold text-foreground">{label}</p>
                              <p className="font-mono-num font-bold text-sm text-primary">
                                {metric === "earnings"
                                  ? `$${Number(payload[0].value).toLocaleString()}`
                                  : `${payload[0].value} bookings`}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey={metric === "earnings" ? "earnings" : "bookings"}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    >
                      {monthlyData.map((entry, idx) => {
                        const val =
                          metric === "earnings" ? entry.earnings : entry.bookings;
                        const isPeak = val > 0 && val === maxVal;
                        return (
                          <Cell
                            key={`cell-${idx}`}
                            fill={isPeak ? "#F59E0B" : "var(--chart-1)"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Orders Card */}
            <div className="rounded-xl bg-card border border-border p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground">
                    Recent Orders
                  </h2>
                  <Link
                    href="/dashboard/owner/my-equipment-rental"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View all →
                  </Link>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center">
                    No rental orders received yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recentOrders.map((order) => (
                      <div
                        key={order._id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-muted border border-border"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg overflow-hidden bg-card border border-border shrink-0">
                            <img
                              src={order.equipmentImage || getCategoryFallbackImage()}
                              alt={order.equipmentName}
                              onError={(e) => {
                                const fallback = getCategoryFallbackImage();
                                if (!e.currentTarget.src.endsWith(fallback)) {
                                  e.currentTarget.src = fallback;
                                }
                              }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">
                              {order.equipmentName}
                            </p>
                            <p className="text-[11px] font-mono-num text-muted-foreground">
                              RNT-{order._id.slice(-4).toUpperCase()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 space-y-1">
                          <div className="text-xs font-mono-num font-bold text-emerald-500">
                            +${Number(order.totalAmount).toLocaleString()}
                          </div>
                          <StatusBadge status={order.bookingStatus} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
