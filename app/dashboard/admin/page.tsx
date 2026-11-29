"use client";

import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
import { getCategoryFallbackImage } from "@/lib/constants";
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
import {
  DollarSign,
  Users,
  Clock,
  CheckSquare,
  ClipboardList,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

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
  const approvedCount =
    allEquipment?.filter((item) => item.status === "approved").length ??
    data?.totalEquipment ??
    0;

  const maxVal = Math.max(
    ...monthlyData.map((m) => (metric === "revenue" ? m.revenue : m.bookings)),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Admin Governance
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Admin System Overview
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            6 platform health KPIs and marketplace transaction volume
          </p>
        </div>

        <Link
          href="/dashboard/admin/users"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          <span>User Governance</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <Loader message="Aggregating platform intelligence..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">
            Failed to generate admin analytics: {error}
          </p>
        </div>
      ) : (
        <>
          {/* 6 KPI Stat Cards (3x2 grid matching v3) */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <StatCard
              label="Gross Merchandise Volume"
              value={`$${(data?.totalRevenue ?? 0).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}`}
              hint="Cumulative platform escrow"
              tone="primary"
              icon={<DollarSign className="w-4 h-4" />}
            />
            <StatCard
              label="Total Platform Users"
              value={data?.totalUsers ?? 0}
              hint="Verified identities"
              icon={<Users className="w-4 h-4" />}
            />
            <StatCard
              label="Pending Moderation"
              value={data?.pendingApprovals ?? 0}
              hint="Awaiting review"
              tone="amber"
              icon={<Clock className="w-4 h-4" />}
            />
            <StatCard
              label="Approved Catalog"
              value={approvedCount}
              hint={`${data?.totalEquipment ?? 0} total listed`}
              tone="emerald"
              icon={<CheckSquare className="w-4 h-4" />}
            />
            <StatCard
              label="Total Bookings"
              value={data?.totalBookings ?? 0}
              hint="Platform reservations"
              icon={<ClipboardList className="w-4 h-4" />}
            />
            <StatCard
              label="Completed Rentals"
              value={data?.completedRentals ?? 0}
              hint="Settled contracts"
              tone="emerald"
              icon={<ShieldCheck className="w-4 h-4" />}
            />
          </div>

          {/* Chart + Pending Approvals Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            {/* Revenue & Activity Bar Chart */}
            <div className="rounded-xl bg-card border border-border p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Platform Monthly GMV &amp; Rentals
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Marketplace transaction volume over time
                  </p>
                </div>

                <div className="inline-flex rounded-lg p-1 bg-muted border border-border self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setMetric("revenue")}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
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
                      allowDecimals={metric === "revenue"}
                      tickFormatter={(val) => (metric === "revenue" ? `$${val}` : `${val}`)}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(29, 78, 216, 0.08)" }}
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-xl bg-card border border-border p-3 shadow-lg text-xs space-y-1">
                              <p className="font-bold text-foreground">{label}</p>
                              <p className="font-mono-num font-bold text-sm text-primary">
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
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    >
                      {monthlyData.map((entry, idx) => {
                        const val =
                          metric === "revenue" ? entry.revenue : entry.bookings;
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

            {/* Pending Approvals Panel */}
            <div className="rounded-xl bg-card border border-border p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground">
                    Pending Moderation Queue
                  </h2>
                  <Link
                    href="/dashboard/admin/equipment"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Open queue →
                  </Link>
                </div>

                {pendingItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center">
                    All equipment listings have been moderated.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingItems.map((item) => (
                      <Link
                        key={item._id}
                        href="/dashboard/admin/equipment"
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-muted border border-border hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg overflow-hidden bg-card border border-border shrink-0">
                            <img
                              src={item.image || getCategoryFallbackImage(item.category)}
                              alt={item.name}
                              onError={(e) => {
                                const fallback = getCategoryFallbackImage(item.category);
                                if (!e.currentTarget.src.endsWith(fallback)) {
                                  e.currentTarget.src = fallback;
                                }
                              }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] font-mono-num text-muted-foreground">
                              ${item.price}/{item.rentalType.toLowerCase()}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={item.status} />
                      </Link>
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
