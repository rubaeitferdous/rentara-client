"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import DataTable, { Column } from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Loader from "@/components/Loader";
import { formatDate } from "@/lib/utils";
import type { UserRecord, Role } from "@/types";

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
      confirmButtonColor: "#1F4D3A",
      cancelButtonColor: "#5F6B66",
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
      confirmButtonColor: "#C0392B",
      cancelButtonColor: "#5F6B66",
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
      header: "User account",
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-[10px] overflow-hidden bg-[#2F6B52] text-white shrink-0 flex items-center justify-center font-heading font-bold text-sm">
            {u.image ? (
              <Image
                src={u.image}
                alt={u.name}
                fill
                className="object-cover"
                sizes="44px"
                unoptimized
              />
            ) : (
              <span>{u.name?.slice(0, 2).toUpperCase() || "US"}</span>
            )}
          </div>
          <div>
            <p className="font-semibold text-foreground line-clamp-1">{u.name}</p>
            <p className="text-xs text-muted-foreground">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Current role",
      render: (u) => <StatusBadge status={u.role || "customer"} />,
    },
    {
      header: "Joined",
      render: (u) => (
        <span className="text-sm text-foreground whitespace-nowrap">
          {formatDate(u.createdAt, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      header: "Modify role",
      render: (u) => (
        <select
          value={u.role || "customer"}
          onChange={(e) => handleRoleChange(u._id, u.name, e.target.value as Role)}
          className="text-sm font-medium px-3 py-1.5 rounded-[10px] border border-border bg-background text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring/30"
        >
          <option value="customer">Customer</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
        </select>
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
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card hover:bg-[#FBE3E0] hover:text-[#A52A1D] hover:border-[#FBE3E0] text-foreground transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="eyebrow-label">Platform Governance</p>
        <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
          Manage users
        </h1>
      </div>

      {/* Pill Search Input */}
      <div className="max-w-[420px]">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="w-full h-11 px-5 rounded-full border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {loading ? (
        <Loader message="Loading registered users..." />
      ) : error ? (
        <div className="rounded-[20px] bg-card border border-destructive/30 p-8 text-center text-destructive">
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
