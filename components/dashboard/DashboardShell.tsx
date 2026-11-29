"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";
import type { Role } from "@/types";
import {
  BarChart3,
  Receipt,
  Heart,
  PlusCircle,
  Wrench,
  ClipboardList,
  ShieldCheck,
  Users,
  CheckSquare,
  Globe,
  UserCog,
  Menu,
  X,
  LogOut,
  ArrowUpRight,
} from "lucide-react";

interface MenuItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const DASHBOARD_MENUS: Record<Role, MenuItem[]> = {
  customer: [
    { href: "/dashboard/customer/my-rentals", label: "My Rentals", icon: Receipt },
    { href: "/dashboard/customer/favorites", label: "Saved Favorites", icon: Heart },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserCog },
  ],
  owner: [
    { href: "/dashboard/owner", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/owner/my-equipment", label: "My Equipment", icon: Wrench },
    { href: "/dashboard/owner/add-equipment", label: "Add Equipment", icon: PlusCircle },
    { href: "/dashboard/owner/my-equipment-rental", label: "Rental Orders", icon: ClipboardList },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "System Overview", icon: ShieldCheck },
    { href: "/dashboard/admin/users", label: "User Governance", icon: Users },
    { href: "/dashboard/admin/equipment", label: "Catalog Moderation", icon: CheckSquare },
    { href: "/dashboard/admin/rentals", label: "Global Rentals", icon: Globe },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserCog },
  ],
};

const ROLE_BADGES: Record<Role, string> = {
  customer: "CUSTOMER PORTAL",
  owner: "OWNER FLEET PORTAL",
  admin: "ADMIN GOVERNANCE",
};

interface DashboardShellProps {
  role: Role;
  user: {
    name: string;
    email: string;
    image?: string;
  };
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function DashboardShell({
  role,
  user,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const menuItems = DASHBOARD_MENUS[role] || DASHBOARD_MENUS.customer;
  const roleBadge = ROLE_BADGES[role] || ROLE_BADGES.customer;

  const handleLogout = async () => {
    try {
      await signOut();
      clearTokenCache();
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const isActive = (href: string) => {
    if (href === "/dashboard/customer/my-rentals") {
      return pathname === href || pathname === "/dashboard/customer";
    }
    return pathname === href;
  };

  const renderSidebarBody = (onNavigate?: () => void) => (
    <>
      <div className="space-y-4">
        {/* Brand */}
        <div>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2 font-extrabold text-sm tracking-wide text-white mb-3"
          >
            <span className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold shrink-0">
              R
            </span>
            <span>RENTARA</span>
          </Link>

          <div className="inline-block text-[10px] font-mono-num font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 tracking-wider">
            {roleBadge}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 pt-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`px-3 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2.5 whitespace-nowrap transition-colors ${
                  active
                    ? "bg-slate-800 text-white border-l-2 border-amber-400 font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? "text-amber-400" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Quick Actions */}
      <div className="pt-4 border-t border-slate-800 mt-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-800 border border-slate-700 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
            {user.image && !avatarFailed ? (
              <img
                src={user.image}
                alt={user.name}
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              user.name?.charAt(0).toUpperCase() || "R"
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-100 truncate">
              {user.name}
            </div>
            <div className="text-[11px] font-mono-num text-slate-400 truncate">
              {user.email}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Link
            href="/"
            onClick={onNavigate}
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Site
          </Link>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              handleLogout();
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Fixed Obsidian Desktop Sidebar */}
      <aside className="hidden md:flex w-56 flex-col justify-between bg-[#090D16] text-slate-100 p-4 border-r border-slate-800 shrink-0 fixed inset-y-0 left-0 z-30">
        {renderSidebarBody()}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-56 flex flex-col min-h-screen min-w-0">
        {/* Top Utility & Context Header */}
        <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="w-9 h-9 rounded-lg border border-border bg-muted text-foreground flex items-center justify-center md:hidden shrink-0 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              {title ? (
                <>
                  <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground truncate">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-xs text-muted-foreground truncate">
                      {subtitle}
                    </p>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2 md:hidden">
                  <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
                    R
                  </span>
                  <span className="font-extrabold text-sm tracking-wide text-foreground">
                    RENTARA
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/equipment"
              className="px-3 py-1.5 rounded-lg bg-muted border border-border text-xs font-semibold text-foreground hover:bg-border/60 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Browse Catalog</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#090D16]/75 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#090D16] text-slate-100 p-4 border-r border-slate-800 flex flex-col justify-between z-10">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-slate-800 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarBody(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}
    </div>
  );
}
