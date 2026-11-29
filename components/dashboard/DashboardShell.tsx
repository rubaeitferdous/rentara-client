"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import ThemeToggle from "@/components/ThemeToggle";
import type { Role } from "@/types";
import {
  LayoutDashboard,
  CalendarDays,
  Heart,
  PlusCircle,
  Package,
  Layers,
  Users,
  User,
  Menu,
  X,
} from "lucide-react";

interface MenuItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const DASHBOARD_MENUS: Record<Role, MenuItem[]> = {
  customer: [
    { href: "/dashboard/customer/my-rentals", label: "My Rentals", icon: CalendarDays },
    { href: "/dashboard/customer/favorites", label: "Saved Favorites", icon: Heart },
    { href: "/dashboard/profile", label: "My Profile", icon: User },
  ],
  owner: [
    { href: "/dashboard/owner", label: "Earnings Analytics", icon: LayoutDashboard },
    { href: "/dashboard/owner/add-equipment", label: "Add Equipment", icon: PlusCircle },
    { href: "/dashboard/owner/my-equipment", label: "My Equipment", icon: Package },
    { href: "/dashboard/owner/my-equipment-rental", label: "Rental Orders", icon: Layers },
    { href: "/dashboard/profile", label: "My Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Platform Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/equipment", label: "All Equipment", icon: Package },
    { href: "/dashboard/admin/rentals", label: "Global Ledger", icon: Layers },
    { href: "/dashboard/profile", label: "My Profile", icon: User },
  ],
};

interface DashboardShellProps {
  role: Role;
  user: {
    name: string;
    email: string;
    image?: string;
  };
  children: React.ReactNode;
}

export default function DashboardShell({ role, user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const menuItems = DASHBOARD_MENUS[role] || DASHBOARD_MENUS.customer;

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
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-start gap-2.5 px-1 group"
        >
          <div className="w-8 h-8 rounded-[10px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-lg shrink-0">
            R
          </div>
          <div className="leading-tight">
            <span className="font-heading font-bold text-[22px] tracking-tight text-white block">
              Rentara
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7F918A] block mt-0.5">
              {role} Console
            </span>
          </div>
        </Link>

        {/* User Profile Mini Card */}
        <div className="p-3 rounded-[16px] bg-white/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-base shrink-0">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              user.name?.charAt(0).toUpperCase() || "R"
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-[#9FB0A8] capitalize">{role}</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-[12px] text-sm transition-colors ${
                  active
                    ? "bg-[#C8F03C] text-[#0F1E18] font-semibold"
                    : "text-[#C9D3CE] font-medium hover:bg-[#1A2D25] hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#0F1E18]" : "text-[#7F918A]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Links */}
      <div className="space-y-3 pt-6 px-3">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={onNavigate}
            className="text-[13px] font-medium text-[#9FB0A8] hover:text-white transition-colors"
          >
            Back to site
          </Link>
          <ThemeToggle />
        </div>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            handleLogout();
          }}
          className="block text-[13px] font-medium text-[#E8907F] hover:text-red-300 transition-colors cursor-pointer"
        >
          Log out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Fixed Deep Forest Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] flex-col justify-between bg-[#0F1E18] text-white p-5 shrink-0 fixed inset-y-0 left-0 z-30">
        {renderSidebarBody()}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-[260px] flex flex-col min-h-screen">
        {/* Mobile Header Bar */}
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-background/95 backdrop-blur-md px-4 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center text-foreground"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-[8px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-sm">
                R
              </div>
              <span className="font-heading font-bold text-lg text-foreground">
                Rentara
              </span>
            </Link>
          </div>

          <ThemeToggle />
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 sm:p-8 lg:px-9 lg:py-10 max-w-[1180px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A120E]/75 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-[260px] max-w-[82vw] bg-[#0F1E18] text-white p-5 flex flex-col justify-between z-10">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center"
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
