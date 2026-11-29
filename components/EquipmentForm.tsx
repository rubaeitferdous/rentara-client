"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import { CATEGORY_NAMES, RENTAL_TYPES } from "@/lib/constants";
import type { Equipment } from "@/types";
import { Upload, Loader2 } from "lucide-react";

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
        toast.success("Equipment updated. Re-submitted for review.");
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
      className="rounded-[24px] bg-card border border-border p-6 sm:p-8 space-y-6"
    >
      {/* Row 1: Title & Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Equipment title *
          </label>
          <input
            name="name"
            defaultValue={initial?.name || ""}
            required
            placeholder="e.g. Caterpillar CAT 320 Hydraulic Excavator"
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Category *
          </label>
          <select
            name="category"
            defaultValue={initial?.category || CATEGORY_NAMES[0]}
            required
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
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
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Brand
          </label>
          <input
            name="brand"
            defaultValue={initial?.brand || ""}
            placeholder="e.g. Caterpillar"
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Model
          </label>
          <input
            name="model"
            defaultValue={initial?.model || ""}
            placeholder="e.g. 320D3"
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Condition
          </label>
          <select
            name="condition"
            defaultValue={initial?.condition || "Excellent"}
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          >
            <option value="Like New">Like New</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Location *
          </label>
          <input
            name="location"
            defaultValue={initial?.location || ""}
            required
            placeholder="e.g. Gulshan, Dhaka"
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </div>

      {/* Row 3: Price, Rental type, Quantity, Image upload / URL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Price (USD) *
          </label>
          <input
            name="price"
            type="number"
            min={1}
            step="any"
            defaultValue={initial?.price || 150}
            required
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Rental type
          </label>
          <select
            name="rentalType"
            defaultValue={initial?.rentalType || "Daily"}
            required
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          >
            {RENTAL_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Available quantity
          </label>
          <input
            name="availableQuantity"
            type="number"
            min={1}
            defaultValue={initial?.availableQuantity || 1}
            required
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </div>

        <label className="h-12 px-4 rounded-[12px] bg-secondary border border-border hover:bg-muted text-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors">
          <Upload className="w-4 h-4 shrink-0" />
          <span className="truncate">{file ? file.name : "Upload image"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {/* Optional Direct Image URL + Preview */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-foreground">
            Or direct image URL *
          </label>
          <input
            type="url"
            value={imageUrl}
            disabled={Boolean(file)}
            onChange={(e) => {
              setImageUrl(e.target.value);
              setPreviewUrl(e.target.value);
            }}
            placeholder="https://..."
            className="w-full h-12 px-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
          />
        </div>

        {previewUrl && (
          <div className="w-28 h-20 rounded-[12px] overflow-hidden border border-border bg-muted shrink-0">
            <img
              src={previewUrl}
              alt="Equipment preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="block text-[13px] font-semibold text-foreground">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={initial?.description || ""}
          required
          placeholder="Specifications, servicing, attachments, capabilities..."
          className="w-full p-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {/* Terms & conditions */}
      <div className="space-y-1.5">
        <label className="block text-[13px] font-semibold text-foreground">
          Terms &amp; conditions
        </label>
        <textarea
          name="terms"
          rows={3}
          defaultValue={
            initial?.terms ||
            "Security deposit required upon delivery. Return equipment clean and with equal fuel levels. Late returns are charged extra."
          }
          required
          placeholder="Security deposit, operator qualifications, fuel, penalties..."
          className="w-full p-4 rounded-[12px] border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-9 h-[50px] rounded-full bg-primary text-primary-foreground text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{uploadingImage ? "Uploading..." : "Saving..."}</span>
            </>
          ) : (
            <span>{initial ? "Update listing" : "Publish listing"}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="px-8 h-[50px] rounded-full border border-border bg-card hover:bg-muted text-foreground text-[15px] font-semibold transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
