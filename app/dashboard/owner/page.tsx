"use client";

import { useState } from "react";
import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import StatCard from "@/components/dashboard/StatCard";
import Loader from "@/components/Loader";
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
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="eyebrow-label">Owner Enterprise Portal</p>
          <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
            Earnings analytics
          </h1>
        </div>

        <Link
          href="/dashboard/owner/add-equipment"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto shrink-0"
        >
          Add equipment
        </Link>
      </div>

      {loading ? (
        <Loader message="Synthesizing owner business analytics..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to generate analytics: {error}</p>
        </div>
      ) : (
        <>
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Listed equipment"
              value={data?.totalEquipment ?? 0}
              hint="Active fleet units"
            />
            <StatCard
              label="Total bookings"
              value={data?.totalBookings ?? 0}
              hint="Reservations placed"
            />
            <StatCard
              label="Completed rentals"
              value={data?.completedRentals ?? 0}
              hint="Fulfilled orders"
            />
            <StatCard
              dark
              label="Gross earnings"
              value={`$${(data?.totalEarnings ?? 0).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}`}
              hint="Cleared revenue"
            />
          </div>

          {/* Chart + Recent Orders Split */}
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
            {/* Revenue & Activity Bar Chart Card */}
            <div className="rounded-[20px] bg-card border border-border p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-[17px] font-bold text-foreground">
                    Revenue &amp; activity
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    Monthly aggregated performance
                  </p>
                </div>

                <div className="inline-flex rounded-full p-1 bg-muted border border-border self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setMetric("earnings")}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      metric === "earnings"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Earnings ($)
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
                      allowDecimals={metric === "earnings"}
                      tickFormatter={(val) => (metric === "earnings" ? `$${val}` : `${val}`)}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(31, 77, 58, 0.06)" }}
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-xl bg-card border border-border p-3 shadow-lg text-xs space-y-1">
                              <p className="font-bold text-foreground">{label}</p>
                              <p className="font-heading font-bold text-sm text-primary">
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
                      radius={[8, 8, 8, 8]}
                      maxBarSize={44}
                    >
                      {monthlyData.map((entry, idx) => {
                        const val =
                          metric === "earnings" ? entry.earnings : entry.bookings;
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

            {/* Recent Orders Card */}
            <div className="rounded-[20px] bg-card border border-border p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-[17px] font-bold text-foreground">
                    Recent orders
                  </h2>
                  <Link
                    href="/dashboard/owner/my-equipment-rental"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View all
                  </Link>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center">
                    No rental orders received yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div
                        key={order._id}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[10px] overflow-hidden bg-[#2F6B52] shrink-0">
                            {order.equipmentImage ? (
                              <img
                                src={order.equipmentImage}
                                alt={order.equipmentName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                                {order.equipmentName.charAt(0)}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {order.equipmentName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Rental order
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-foreground shrink-0">
                          ${Number(order.totalAmount).toLocaleString()}
                        </span>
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
