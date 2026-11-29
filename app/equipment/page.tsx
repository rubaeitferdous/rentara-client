"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { api } from "@/lib/api";
import type { Equipment, Paged } from "@/types";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/constants";
import EquipmentCard from "@/components/EquipmentCard";
import Loader from "@/components/Loader";
import {
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

function EquipmentCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "All";
  const initialRentalType = searchParams.get("rentalType") || "All";
  const initialSort = searchParams.get("sort") || "newest";
  const initialMinPrice = searchParams.get("minPrice") || "";
  const initialMaxPrice = searchParams.get("maxPrice") || "";
  const initialAvailability = searchParams.get("availability") || "all";
  const initialPage = parseInt(searchParams.get("page") || "1", 10);

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [rentalType, setRentalType] = useState(initialRentalType);
  const [sort, setSort] = useState(initialSort);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [availability, setAvailability] = useState(initialAvailability);
  const [page, setPage] = useState(initialPage);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [data, setData] = useState<Paged<Equipment> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const syncQuery = useCallback(
    (updates: Record<string, string | number>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === "All" || value === "all") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  useEffect(() => {
    const qSearch = searchParams.get("search") || "";
    const qCat = searchParams.get("category") || "All";
    const qRent = searchParams.get("rentalType") || "All";
    const qSort = searchParams.get("sort") || "newest";
    const qMin = searchParams.get("minPrice") || "";
    const qMax = searchParams.get("maxPrice") || "";
    const qAvail = searchParams.get("availability") || "all";
    const qPage = parseInt(searchParams.get("page") || "1", 10);

    setSearch(qSearch);
    setDebouncedSearch(qSearch);
    setCategory(qCat);
    setRentalType(qRent);
    setSort(qSort);
    setMinPrice(qMin);
    setMaxPrice(qMax);
    setAvailability(qAvail);
    setPage(qPage);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      if (search !== (searchParams.get("search") || "")) {
        syncQuery({ search, page: 1 });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [search, searchParams, syncQuery]);

  const fetchEquipment = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const queryParams = new URLSearchParams();
      if (debouncedSearch.trim()) queryParams.set("search", debouncedSearch.trim());
      if (category && category !== "All") queryParams.set("category", category);
      if (rentalType && rentalType !== "All") queryParams.set("rentalType", rentalType);
      if (minPrice) queryParams.set("minPrice", minPrice);
      if (maxPrice) queryParams.set("maxPrice", maxPrice);
      if (availability && availability !== "all")
        queryParams.set("availability", availability);
      if (sort) queryParams.set("sort", sort);
      queryParams.set("page", String(page));
      queryParams.set("limit", "9");

      const res = await api<Paged<Equipment>>(
        `/equipment?${queryParams.toString()}`,
        {},
        false
      );
      setData(res);
    } catch (err: any) {
      console.error("Catalog fetch error:", err);
      setError(err.message || "Failed to load equipment catalog.");
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    category,
    rentalType,
    minPrice,
    maxPrice,
    availability,
    sort,
    page,
  ]);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  const handleCategorySelect = (newCat: string) => {
    setCategory(newCat);
    setPage(1);
    syncQuery({ category: newCat, page: 1 });
  };

  const handleRentalTypeSelect = (newType: string) => {
    setRentalType(newType);
    setPage(1);
    syncQuery({ rentalType: newType, page: 1 });
  };

  const handleSortChange = (newSort: string) => {
    setSort(newSort);
    syncQuery({ sort: newSort });
  };

  const handleAvailabilityChange = (newAvail: string) => {
    setAvailability(newAvail);
    setPage(1);
    syncQuery({ availability: newAvail, page: 1 });
  };

  const handlePriceApply = () => {
    setPage(1);
    syncQuery({ minPrice, maxPrice, page: 1 });
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategory("All");
    setRentalType("All");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setAvailability("all");
    setPage(1);
    router.push(pathname, { scroll: false });
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    syncQuery({ page: newPage });
    window.scrollTo({ top: 150, behavior: "smooth" });
  };

  const items = data?.equipment || data?.items || [];
  const totalPages = data?.totalPages || 1;
  const totalCount = data?.total || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Header & Inline Search + Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Equipment Catalog
          </h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono-num">
            {loading
              ? "Querying verified assets..."
              : `Showing ${items.length} of ${totalCount} verified assets · URL-synced filters & multi-horizon pricing`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search model or city..."
            className="px-3 py-2 rounded-lg bg-card border border-border text-xs w-52 sm:w-60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />

          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-3 py-2 rounded-lg bg-card border border-border text-xs text-foreground focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="newest">Sort: Featured</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              showAdvanced
                ? "r-primary-soft border-primary"
                : "bg-card border-border text-foreground hover:bg-muted"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Refine</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills Row */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCategorySelect("All")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
            category === "All"
              ? "bg-primary text-primary-foreground border-transparent"
              : "bg-card border-border text-foreground hover:bg-muted"
          }`}
        >
          All
        </button>

        {CATEGORIES.map((c) => {
          const active = category === c.name;
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => handleCategorySelect(c.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "bg-card border-border text-foreground hover:bg-muted"
              }`}
            >
              {c.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Expandable / Quick Horizon, Availability & Price Bar */}
      {(showAdvanced ||
        rentalType !== "All" ||
        availability !== "all" ||
        minPrice ||
        maxPrice) && (
        <div className="bg-card border border-border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono-num">
              Rental Horizon
            </label>
            <div className="flex flex-wrap gap-1.5">
              {["All", ...RENTAL_TYPES].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleRentalTypeSelect(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    rentalType === t
                      ? "bg-primary text-primary-foreground border-transparent"
                      : "bg-secondary border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono-num">
              Availability
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All" },
                { id: "available", label: "In Stock" },
                { id: "unavailable", label: "Rented Out" },
              ].map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => handleAvailabilityChange(av.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    availability === av.id
                      ? "bg-[#F59E0B] text-[#0B1120] border-transparent"
                      : "bg-secondary border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {av.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono-num">
              Price Bounds ($)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onBlur={handlePriceApply}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-secondary text-xs font-mono-num text-foreground"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onBlur={handlePriceApply}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-secondary text-xs font-mono-num text-foreground"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handlePriceApply}
              className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-1.5 rounded-lg border border-border bg-secondary text-foreground text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>
      )}

      {/* Equipment Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 rounded-xl bg-card border border-border animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-destructive">{error}</p>
          <button
            type="button"
            onClick={fetchEquipment}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl r-primary-soft flex items-center justify-center mx-auto">
            <PackageOpen className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            No equipment matches your filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item._id} className="h-full">
              <EquipmentCard item={item} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border pt-5">
          <span className="text-xs font-mono-num text-muted-foreground">
            Page <strong className="text-foreground">{page}</strong> of{" "}
            <strong className="text-foreground">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="p-2 rounded-lg border border-border bg-card text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted cursor-pointer"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, pIdx) => {
              const pageNum = pIdx + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-8 h-8 rounded-lg font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                    page === pageNum
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="p-2 rounded-lg border border-border bg-card text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted cursor-pointer"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AllEquipmentPage() {
  return (
    <Suspense fallback={<Loader fullScreen message="Loading Equipment Catalog..." />}>
      <EquipmentCatalog />
    </Suspense>
  );
}
