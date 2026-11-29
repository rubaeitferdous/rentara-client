"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { api } from "@/lib/api";
import type { Equipment, Paged } from "@/types";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/constants";
import EquipmentCard from "@/components/EquipmentCard";
import Loader from "@/components/Loader";
import {
  Filter,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  X,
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

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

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
      if (availability && availability !== "all") queryParams.set("availability", availability);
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
  }, [debouncedSearch, category, rentalType, minPrice, maxPrice, availability, sort, page]);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    syncQuery({ search, page: 1 });
  };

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
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const items = data?.equipment || data?.items || [];
  const totalPages = data?.totalPages || 1;
  const totalCount = data?.total || 0;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-14 space-y-8">
      {/* Header & Full-Width Pill Search Bar */}
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="eyebrow-label">Full Marketplace Fleet</p>
          <h1 className="font-heading text-4xl md:text-[44px] font-bold tracking-tight text-foreground leading-none">
            All equipment
          </h1>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="w-full h-14 rounded-full bg-card border border-border px-2 pl-6 flex items-center justify-between gap-3"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, location, brand..."
            className="flex-1 bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="submit"
            className="px-7 h-10 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Two-Column Catalog Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block rounded-[24px] bg-card border border-border p-6 space-y-6 sticky top-24">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[17px] font-bold text-foreground">
              Filter &amp; refine
            </h2>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[13px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Category Radio List */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Category
            </p>
            <div className="space-y-2">
              {["All", ...CATEGORIES.map((c) => c.name)].map((catName) => {
                const selected = category === catName;
                const displayLabel =
                  catName === "All"
                    ? "All categories"
                    : catName.replace(" Equipment", "");

                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => handleCategorySelect(catName)}
                    className="w-full flex items-center gap-2.5 text-left py-1 cursor-pointer group"
                  >
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? "bg-[#C8F03C] border-primary"
                          : "bg-card border-border group-hover:border-primary/50"
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        selected
                          ? "font-medium text-foreground"
                          : "text-foreground/85 group-hover:text-foreground"
                      }`}
                    >
                      {displayLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rental Type Pills */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Rental type
            </p>
            <div className="flex flex-wrap gap-2">
              {["All", ...RENTAL_TYPES].map((t) => {
                const active = rentalType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleRentalTypeSelect(t)}
                    className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border text-foreground hover:bg-muted"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Availability
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "All" },
                { id: "available", label: "In stock" },
                { id: "unavailable", label: "Rented out" },
              ].map((av) => {
                const active = availability === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => handleAvailabilityChange(av.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-accent text-accent-foreground"
                        : "bg-card border border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {av.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Price range
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onBlur={handlePriceApply}
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onBlur={handlePriceApply}
                className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={handlePriceApply}
                className="w-full py-2 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              >
                Apply price range
              </button>
            )}
          </div>

          {/* Sort By */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Sort by
            </p>
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 cursor-pointer"
            >
              <option value="newest">Recently added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </aside>

        {/* Main Grid Area */}
        <div className="space-y-6">
          {/* Top Status & Mobile Filter Bar */}
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-muted-foreground">
              {loading
                ? "Loading inventory..."
                : `Showing ${items.length} of ${totalCount} items`}
            </p>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-card text-xs font-semibold text-foreground"
              >
                <Filter className="w-3.5 h-3.5 text-primary" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[20px] h-[340px] bg-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[20px] bg-card border border-border p-10 text-center space-y-3">
              <p className="text-sm text-destructive font-semibold">{error}</p>
              <button
                type="button"
                onClick={fetchEquipment}
                className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-[24px] bg-card border border-border p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-accent text-accent-foreground flex items-center justify-center mx-auto">
                <PackageOpen className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground">
                No equipment matches your filters
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try clearing filters, choosing a different industry category, or broadening your search.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {items.map((item) => (
                <div key={item._id} className="h-full">
                  <EquipmentCard item={item} />
                </div>
              ))}
            </div>
          )}

          {/* Circular Pill Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                className="w-10 h-10 rounded-full border border-border bg-card text-foreground flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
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
                    className={`w-10 h-10 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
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
                className="w-10 h-10 rounded-full border border-border bg-card text-foreground flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted transition-colors cursor-pointer"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Slide-Over Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A120E]/70 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-card border-l border-border p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  <span>Filter &amp; refine</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground"
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Rental type
                </label>
                <select
                  value={rentalType}
                  onChange={(e) => handleRentalTypeSelect(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground"
                >
                  <option value="All">All types</option>
                  {RENTAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Sort by
                </label>
                <select
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[12px] border border-border bg-background text-sm text-foreground"
                >
                  <option value="newest">Recently added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Price range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full h-11 px-3 rounded-[12px] border border-border bg-background text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full h-11 px-3 rounded-[12px] border border-border bg-background text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border space-y-2">
              <button
                type="button"
                onClick={() => {
                  handlePriceApply();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm"
              >
                Apply filters
              </button>
              <button
                type="button"
                onClick={() => {
                  handleResetFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-3 rounded-full border border-border text-sm font-semibold text-muted-foreground hover:bg-muted"
              >
                Reset
              </button>
            </div>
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
