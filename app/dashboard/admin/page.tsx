"use client";

import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import StatCard from "@/components/dashboard/StatCard";
import Loader from "@/components/Loader";
import type { AdminAnalytics, Equipment } from "@/types";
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

export default function AdminDashboardPage() {
  const { data, loading, error } = useApi<AdminAnalytics>("/analytics/admin");
  const { data: allEquipment } = useApi<Equipment[]>("/equipment/admin/all");
  const [metric, setMetric] = useState<"revenue" | "bookings">("revenue");

  const monthlyData = data?.monthly?.length
    ? data.monthly
    : [
        { month: "Jan", revenue: 0, bookings: 0 },
        { month: "Feb", revenue: 0, bookings: 0 },
        { month: "Mar", revenue: 0, bookings: 0 },
      ];

  const pendingItems =
    allEquipment?.filter((item) => item.status === "pending").slice(0, 4) || [];
  const maxVal = Math.max(
    ...monthlyData.map((m) => (metric === "revenue" ? m.revenue : m.bookings)),
    0
  );

  return (
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Platform Administration</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            Platform overview
          </h1>
        </div>

        <Link
          href="/dashboard/admin/users"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          Manage users
        </Link>
      </div>

      {loading ? (
        <Loader message="Aggregating platform intelligence..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">
            Failed to generate admin analytics: {error}
          </p>
        </div>
      ) : (
        <>
          {/* 6 KPI Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard
              label="Users"
              value={data?.totalUsers ?? 0}
              hint="accounts"
            />
            <StatCard
              label="Equipment"
              value={data?.totalEquipment ?? 0}
              hint="listed"
            />
            <StatCard
              label="Bookings"
              value={data?.totalBookings ?? 0}
              hint="all time"
            />
            <StatCard
              label="Pending"
              value={data?.pendingApprovals ?? 0}
              hint="to review"
            />
            <StatCard
              label="Completed"
              value={data?.completedRentals ?? 0}
              hint="fulfilled"
            />
            <StatCard
              dark
              label="Gross volume"
              value={`$${(data?.totalRevenue ?? 0).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}`}
              hint="platform"
            />
          </div>

          {/* Chart + Pending Approvals Split */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
            {/* Revenue & Activity Bar Chart */}
            <div className="rounded-[20px] bg-card border border-border p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-[17px] font-bold text-foreground">
                    Platform revenue &amp; activity
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    Total platform gross over time
                  </p>
                </div>

                <div className="inline-flex rounded-full p-1 bg-muted border border-border self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setMetric("revenue")}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      metric === "revenue"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Revenue ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetric("bookings")}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      metric === "bookings"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Bookings
                  </button>
                </div>
              </div>

              <div className="w-full h-72 pt-2">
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
                      className="text-xs opacity-60"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="currentColor"
                      className="text-xs opacity-60"
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={metric === "revenue"}
                      tickFormatter={(val) => (metric === "revenue" ? `$${val}` : `${val}`)}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(31, 77, 58, 0.06)" }}
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-xl bg-card border border-border p-3 shadow-lg text-xs space-y-1">
                              <p className="font-bold text-foreground">{label}</p>
                              <p className="font-heading font-bold text-sm text-primary">
                                {metric === "revenue"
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
                      dataKey={metric === "revenue" ? "revenue" : "bookings"}
                      radius={[8, 8, 8, 8]}
                      maxBarSize={44}
                    >
                      {monthlyData.map((entry, idx) => {
                        const val =
                          metric === "revenue" ? entry.revenue : entry.bookings;
                        const isPeak = val > 0 && val === maxVal;
                        return (
                          <Cell
                            key={`cell-${idx}`}
                            fill={isPeak ? "#C8F03C" : "var(--chart-1)"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pending Approvals Panel */}
            <div className="rounded-[20px] bg-card border border-border p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-[17px] font-bold text-foreground">
                    Pending approvals
                  </h2>
                  <Link
                    href="/dashboard/admin/equipment"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    All listings
                  </Link>
                </div>

                {pendingItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center">
                    All equipment listings are currently reviewed.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pendingItems.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[10px] overflow-hidden bg-[#2F6B52] shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                                {item.name.charAt(0)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {item.location}
                            </p>
                          </div>
                        </div>

                        <Link
                          href="/dashboard/admin/equipment"
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FBF0D5] text-[#8A5A0B] dark:bg-amber-950/60 dark:text-amber-300 shrink-0 hover:opacity-90"
                        >
                          Review
                        </Link>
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
