"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import Loader from "@/components/Loader";
import { Loader2 } from "lucide-react";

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

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <p className="eyebrow-label">Account</p>
        <h1 className="font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-foreground leading-none">
          My profile
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
        {/* Left Profile Summary Card */}
        <div className="rounded-[24px] bg-card border border-border p-8 flex flex-col items-center text-center space-y-5">
          <div className="w-[120px] h-[120px] rounded-full overflow-hidden bg-[#2F6B52] text-white flex items-center justify-center font-heading text-4xl font-bold shrink-0">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={u.name}
                className="w-full h-full object-cover"
              />
            ) : (
              u.name?.charAt(0).toUpperCase() || "U"
            )}
          </div>

          <div className="space-y-1 w-full">
            <h2 className="font-heading text-xl font-bold text-foreground truncate">
              {u.name}
            </h2>
            <p className="text-[13px] text-muted-foreground truncate">{u.email}</p>
          </div>

          <span className="badge-warm capitalize">{u.role || "customer"}</span>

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
            className="w-full h-11 rounded-full border border-border bg-card hover:bg-muted text-foreground text-sm font-semibold transition-colors cursor-pointer"
          >
            {file ? "Photo selected" : "Change photo"}
          </button>
        </div>

        {/* Right Personal Details Form Card */}
        <div className="rounded-[24px] bg-card border border-border p-7 sm:p-8 space-y-6">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Personal details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-foreground">
                  Full name *
                </label>
                <input
                  name="name"
                  defaultValue={u.name}
                  required
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-foreground">
                  Email (primary)
                </label>
                <input
                  value={u.email}
                  readOnly
                  disabled
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-muted text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-foreground">
                  Phone number
                </label>
                <input
                  name="phone"
                  defaultValue={u.phone || ""}
                  placeholder="+880 1700-000000"
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-foreground">
                  Profile photo URL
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
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-50"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-[13px] font-semibold text-foreground">
                  Physical / depot address
                </label>
                <input
                  name="address"
                  defaultValue={u.address || ""}
                  placeholder="City, District, Postal code"
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-8 h-[50px] rounded-full bg-primary text-primary-foreground text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{uploadingImage ? "Uploading..." : "Saving..."}</span>
                  </>
                ) : (
                  <span>Save changes</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
