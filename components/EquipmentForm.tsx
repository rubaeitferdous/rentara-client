"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import { CATEGORY_NAMES, RENTAL_TYPES } from "@/lib/constants";
import type { Equipment } from "@/types";
import { Upload, Loader2, ShieldCheck } from "lucide-react";

interface EquipmentFormProps {
  initial?: Equipment;
  redirectTo: string;
}

export default function EquipmentForm({ initial, redirectTo }: EquipmentFormProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(initial?.image || "");
  const [imageUrl, setImageUrl] = useState<string>(initial?.image || "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setImageUrl("");
    }
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const name = String(fd.get("name") || "").trim();
    const description = String(fd.get("description") || "").trim();
    const category = String(fd.get("category") || "");
    const location = String(fd.get("location") || "").trim();
    const price = Number(fd.get("price"));
    const rentalType = String(fd.get("rentalType") || "Daily");
    const availableQuantity = Number(fd.get("availableQuantity"));
    const condition = String(fd.get("condition") || "Excellent");
    const brand = String(fd.get("brand") || "").trim();
    const model = String(fd.get("model") || "").trim();
    const terms = String(fd.get("terms") || "").trim();

    if (
      !name ||
      !description ||
      !category ||
      !location ||
      !price ||
      !availableQuantity
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      let finalImage = imageUrl.trim();

      if (file) {
        setUploadingImage(true);
        try {
          finalImage = await uploadImage(file);
        } catch (uploadErr: any) {
          throw new Error(`Image upload failed: ${uploadErr.message}`);
        } finally {
          setUploadingImage(false);
        }
      }

      if (!finalImage) {
        throw new Error("Please supply an image for this equipment listing.");
      }

      const payload = {
        name,
        description,
        category,
        location,
        price,
        rentalType,
        availableQuantity,
        condition,
        brand,
        model,
        image: finalImage,
        terms,
      };

      if (initial?._id) {
        await api(`/equipment/${initial._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Equipment updated. Re-submitted for moderation review.");
      } else {
        await api("/equipment", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(
          "Equipment submitted! It is now pending administrative approval."
        );
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err: any) {
      console.error("Equipment submit error:", err);
      toast.error(err.message || "Failed to save equipment listing.");
    } finally {
      setLoading(false);
      setUploadingImage(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-card border border-border p-6 space-y-5 max-w-4xl"
    >
      {/* Row 1: Title & Category */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Equipment Title *
          </label>
          <input
            name="name"
            defaultValue={initial?.name || ""}
            required
            placeholder="e.g., Caterpillar CAT 320 Hydraulic Excavator"
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Sector Category *
          </label>
          <select
            name="category"
            defaultValue={initial?.category || CATEGORY_NAMES[0]}
            required
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            {CATEGORY_NAMES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Brand, Model, Condition, Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Brand
          </label>
          <input
            name="brand"
            defaultValue={initial?.brand || ""}
            placeholder="e.g., Caterpillar"
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Model
          </label>
          <input
            name="model"
            defaultValue={initial?.model || ""}
            placeholder="e.g., 320D3"
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-mono-num text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Condition
          </label>
          <select
            name="condition"
            defaultValue={initial?.condition || "Excellent"}
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            <option value="Like New">Like New</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Depot / Location City *
          </label>
          <input
            name="location"
            defaultValue={initial?.location || ""}
            required
            placeholder="e.g., Gulshan, Dhaka"
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>
      </div>

      {/* Row 3: Price, Rental type, Quantity */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Rate (USD) *
          </label>
          <input
            name="price"
            type="number"
            min={1}
            step="any"
            defaultValue={initial?.price || 150}
            required
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-mono-num text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Billing Horizon
          </label>
          <select
            name="rentalType"
            defaultValue={initial?.rentalType || "Daily"}
            required
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            {RENTAL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold block mb-1.5 text-foreground">
            Available Units *
          </label>
          <input
            name="availableQuantity"
            type="number"
            min={1}
            defaultValue={initial?.availableQuantity || 1}
            required
            className="w-full px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-mono-num text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </div>
      </div>

      {/* ImgBB Cloud Upload Zone + Image URL */}
      <div className="rounded-xl border-2 border-dashed border-border bg-muted/40 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-foreground">
              ImgBB Cloud Upload Zone
            </div>
            <p className="text-[11px] text-muted-foreground">
              Upload a high-resolution asset photo or paste a direct image URL below.
            </p>
          </div>
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg r-primary-soft text-xs font-bold cursor-pointer hover:opacity-90 shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{file ? file.name : "Upload Photo"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
          <input
            type="url"
            value={imageUrl}
            disabled={Boolean(file)}
            onChange={(e) => {
              setImageUrl(e.target.value);
              setPreviewUrl(e.target.value);
            }}
            placeholder="https://... direct image URL *"
            className="w-full px-3 py-2 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground disabled:opacity-50"
          />

          {previewUrl && (
            <div className="w-24 h-16 rounded-lg overflow-hidden border border-border bg-muted shrink-0">
              <img
                src={previewUrl}
                alt="Equipment preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="text-xs font-semibold block mb-1.5 text-foreground">
          Technical Description *
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={initial?.description || ""}
          required
          placeholder="Specifications, servicing logs, attachments, operating capabilities..."
          className="w-full p-3 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      {/* Terms & conditions */}
      <div>
        <label className="text-xs font-semibold block mb-1.5 text-foreground">
          Safety &amp; Rental Terms *
        </label>
        <textarea
          name="terms"
          rows={2}
          defaultValue={
            initial?.terms ||
            "Security deposit required upon delivery. Return equipment clean and with equal fuel levels. Late returns are charged extra."
          }
          required
          placeholder="Security deposit, operator qualifications, fuel policy..."
          className="w-full p-3 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
      </div>

      {/* Submit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Listings go through Admin Moderation before going live.</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{uploadingImage ? "Uploading..." : "Saving..."}</span>
              </>
            ) : (
              <span>
                {initial ? "Save Equipment Changes" : "Submit Listing for Moderation"}
              </span>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
