"use client";

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { UserRecord, Role } from "@/types";
import { Search } from "lucide-react";

function UserAvatar({ name, image }: { name: string; image?: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials = name?.slice(0, 2).toUpperCase() || "US";

  return (
    <div className="w-9 h-9 rounded-lg overflow-hidden r-primary-soft shrink-0 flex items-center justify-center font-bold text-xs">
      {image && !failed ? (
        <img
          src={image}
          alt={name}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  const { data: initialData, loading, error } = useApi<UserRecord[]>("/users");
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (initialData) {
      setUsers(initialData);
    }
  }, [initialData]);

  const handleRoleChange = async (
    userId: string,
    userName: string,
    newRole: Role
  ) => {
    const result = await Swal.fire({
      title: "Update account role?",
      text: `Change permission tier for ${userName} to "${newRole.toUpperCase()}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#1D4ED8",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, update",
      cancelButtonText: "Cancel",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      toast.success(`Role updated to ${newRole}`);
    } catch (err: any) {
      console.error("Failed to update role:", err);
      toast.error(err.message || "Could not change role");
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    const result = await Swal.fire({
      title: "Delete user account?",
      text: `Permanently delete account for "${userName}"? This will terminate their access and data.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#E11D48",
      cancelButtonColor: "#475569",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      background: "var(--card)",
      color: "var(--foreground)",
    });

    if (!result.isConfirmed) return;

    try {
      await api(`/users/${userId}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success("User account deleted successfully");
    } catch (err: any) {
      console.error("Failed to delete user:", err);
      toast.error(err.message || "Could not delete user account");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.role && u.role.toLowerCase().includes(q))
    );
  });

  const columns: Column<UserRecord>[] = [
    {
      header: "User",
      render: (u) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={u.name} image={u.image} />
          <span className="font-semibold text-foreground line-clamp-1">
            {u.name}
          </span>
        </div>
      ),
    },
    {
      header: "Email",
      render: (u) => (
        <span className="font-mono-num text-muted-foreground">{u.email}</span>
      ),
    },
    {
      header: "Current Role",
      render: (u) => <StatusBadge status={u.role || "customer"} />,
    },
    {
      header: "Modify Role",
      render: (u) => (
        <select
          value={u.role || "customer"}
          onChange={(e) => handleRoleChange(u._id, u.name, e.target.value as Role)}
          className="px-2.5 py-1.5 rounded-lg bg-muted border border-border text-xs font-semibold capitalize text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring/40"
        >
          <option value="customer">customer</option>
          <option value="owner">owner</option>
          <option value="admin">admin</option>
        </select>
      ),
    },
    {
      header: "Joined",
      render: (u) => (
        <span className="font-mono-num text-muted-foreground whitespace-nowrap">
          {formatDate(u.createdAt, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      header: "Action",
      className: "text-right",
      render: (u) => (
        <div className="text-right">
          <button
            type="button"
            onClick={() => handleDeleteUser(u._id, u.name)}
            className="px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
            Admin Governance
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            User Governance
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Dynamic RBAC role assignment across Customer, Owner, and Admin accounts
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, role..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>
      </div>

      {loading ? (
        <Loader message="Loading registered users..." />
      ) : error ? (
        <div className="rounded-xl bg-card border border-destructive/30 p-8 text-center text-destructive">
          <p className="font-semibold text-sm">Failed to load users: {error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={filteredUsers}
          emptyMessage="No matching users found."
        />
      )}
    </div>
  );
}
