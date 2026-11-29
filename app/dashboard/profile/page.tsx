"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import Loader from "@/components/Loader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Loader2, Upload, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState<string>("");

  if (isPending || !session?.user) {
    return <Loader fullScreen message="Loading your profile details..." />;
  }

  const u = session.user as {
    name: string;
    email: string;
    image?: string | null;
    role?: string;
    phone?: string;
    address?: string;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setPhotoUrl("");
    }
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const address = String(fd.get("address") || "").trim();

    setSaving(true);
    try {
      let finalImage = photoUrl.trim() || u.image || "";

      if (file) {
        setUploadingImage(true);
        try {
          finalImage = await uploadImage(file);
        } catch (uploadErr: any) {
          throw new Error(`Profile image upload failed: ${uploadErr.message}`);
        } finally {
          setUploadingImage(false);
        }
      }

      await api("/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          phone,
          address,
          image: finalImage,
        }),
      });

      toast.success("Profile information updated successfully!");
      router.refresh();
    } catch (err: any) {
      console.error("Profile update error:", err);
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  }

  const currentAvatar = previewUrl || photoUrl || u.image;
  const initials = u.name
    ? u.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono-num font-bold uppercase tracking-wider text-primary">
          Account Governance
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Profile Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Update your full name, phone, delivery address, and ImgBB avatar
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Left Identity Summary Card */}
        <div className="rounded-xl bg-card border border-border p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 rounded-full overflow-hidden r-primary-soft flex items-center justify-center font-extrabold text-2xl shrink-0">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={u.name}
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div className="space-y-1 w-full">
            <h2 className="font-bold text-sm text-foreground truncate">{u.name}</h2>
            <p className="text-xs font-mono-num text-muted-foreground truncate">
              {u.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={u.role || "customer"} />
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-lg border border-border bg-muted hover:bg-border/60 text-foreground text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-3.5 h-3.5" />
            {file ? "Photo Selected" : "Upload Avatar (ImgBB)"}
          </button>
        </div>

        {/* Right Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-card border border-border p-6 space-y-5 max-w-2xl"
        >
          <div className="flex items-center gap-4 pb-4 border-b border-border">
            <div className="w-12 h-12 rounded-full r-primary-soft flex items-center justify-center font-extrabold text-sm shrink-0">
              {initials}
            </div>
            <div>
              <div className="font-bold text-sm text-foreground">{u.name}</div>
              <div className="text-xs text-muted-foreground">
                Verified Rentara Identity · Changes sync across invoices and bookings
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5 text-foreground">
                Full Name *
              </label>
              <input
                name="name"
                defaultValue={u.name}
                required
                className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5 text-foreground">
                Primary Email
              </label>
              <input
                value={u.email}
                readOnly
                disabled
                className="w-full px-3 py-2.5 rounded-lg bg-muted/60 border border-border text-xs font-mono-num text-muted-foreground cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5 text-foreground">
                Phone Number
              </label>
              <input
                name="phone"
                defaultValue={u.phone || ""}
                placeholder="+880 1700-000000"
                className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-mono-num text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5 text-foreground">
                Avatar Image URL (optional)
              </label>
              <input
                type="url"
                value={photoUrl}
                disabled={Boolean(file)}
                onChange={(e) => {
                  setPhotoUrl(e.target.value);
                  setPreviewUrl(e.target.value);
                }}
                placeholder="https://..."
                className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1.5 text-foreground">
              Delivery / Jobsite Address
            </label>
            <input
              name="address"
              defaultValue={u.address || ""}
              placeholder="City, District, Postal Code"
              className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{uploadingImage ? "Uploading Avatar..." : "Saving..."}</span>
              </>
            ) : (
              <span>Save Profile Changes</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
