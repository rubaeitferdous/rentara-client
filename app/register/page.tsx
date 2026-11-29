"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { signUp, signIn, useSession } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import ThemeToggle from "@/components/ThemeToggle";
import { Upload, CheckCircle2, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [photoUrl, setPhotoUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [password, setPassword] = useState("");
  const [accountIntent, setAccountIntent] = useState<"customer" | "owner">("customer");

  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace("/");
    }
  }, [session, sessionPending, router]);

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setPhotoUrl("");
    }
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim().toLowerCase();

    if (!hasMinLength) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }
    if (!hasUppercase) {
      toast.error("Password must contain at least one uppercase letter (A-Z).");
      return;
    }
    if (!hasLowercase) {
      toast.error("Password must contain at least one lowercase letter (a-z).");
      return;
    }

    setLoading(true);
    try {
      let finalImageUrl = photoUrl.trim();

      if (file) {
        setUploadingImage(true);
        try {
          finalImageUrl = await uploadImage(file);
        } catch (uploadErr: any) {
          throw new Error(`Profile image upload failed: ${uploadErr.message}`);
        } finally {
          setUploadingImage(false);
        }
      }

      const { error } = await signUp.email({
        name,
        email,
        password,
        image: finalImageUrl || undefined,
      });

      if (error) {
        throw new Error(error.message || "Registration failed. Please check your details.");
      }

      clearTokenCache();

      await Swal.fire({
        icon: "success",
        title: "Welcome to Rentara!",
        text: "Your account has been created successfully.",
        confirmButtonColor: "#1D4ED8",
        timer: 1800,
        showConfirmButton: false,
      });

      router.push("/");
      router.refresh();
    } catch (err: any) {
      console.error("Registration error:", err);
      toast.error(err.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
      setUploadingImage(false);
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/",
      });
    } catch (err: any) {
      console.error("Google sign in error:", err);
      toast.error("Failed to connect with Google.");
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-card">
      {/* Left Obsidian Carbon Panel */}
      <div className="hidden md:flex bg-[#090D16] text-white p-8 sm:p-12 flex-col justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-extrabold tracking-tight text-base w-fit"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm">
            R
          </span>
          <span>RENTARA</span>
        </Link>

        <div className="space-y-4 my-10 max-w-lg">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            Join 4,200+ Contractors &amp;{" "}
            <span className="text-blue-400">Verified Fleet Owners.</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Create your Rentara identity for instant Stripe-escrow equipment
            rentals and fleet analytics.
          </p>
        </div>

        <div className="text-xs font-mono-num text-slate-500">
          STRIPE ESCROW · INSTANT VERIFICATION
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="relative bg-card flex flex-col justify-center p-6 sm:p-12">
        <div className="flex items-center justify-between md:justify-end md:absolute md:top-6 md:right-6 mb-6 md:mb-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-sm text-foreground md:hidden"
          >
            <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-xs">
              R
            </span>
            <span>RENTARA</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Back to site
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="max-w-md mx-auto w-full space-y-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            Create your account
          </h2>

          {/* Account Intent Cards */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountIntent("customer")}
              className={`p-3 rounded-xl text-left transition cursor-pointer ${
                accountIntent === "customer"
                  ? "border-2 border-primary r-primary-soft"
                  : "border border-border bg-secondary text-foreground"
              }`}
            >
              <div className="text-xs font-bold">Customer</div>
              <div className="text-[11px] opacity-80">Rent verified gear</div>
            </button>
            <button
              type="button"
              onClick={() => setAccountIntent("owner")}
              className={`p-3 rounded-xl text-left transition cursor-pointer ${
                accountIntent === "owner"
                  ? "border-2 border-primary r-primary-soft"
                  : "border border-border bg-secondary text-foreground"
              }`}
            >
              <div className="text-xs font-bold">Equipment Owner</div>
              <div className="text-[11px] opacity-80">List &amp; earn payouts</div>
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            <input
              name="name"
              type="text"
              required
              placeholder="Full Name"
              className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
            <input
              name="email"
              type="email"
              required
              placeholder="Work Email"
              className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
            <div>
              <input
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create Password"
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
              {password.length > 0 && (
                <div className="pt-1.5 flex flex-wrap gap-1.5 text-[10px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold ${
                      hasMinLength
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {hasMinLength ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    6+ chars
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold ${
                      hasUppercase
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {hasUppercase ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    1 uppercase
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold ${
                      hasLowercase
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {hasLowercase ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    1 lowercase
                  </span>
                </div>
              )}
            </div>

            {/* Avatar Upload or URL */}
            <div className="space-y-2">
              {(previewUrl || photoUrl) && (
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-secondary border border-border">
                  <img
                    src={previewUrl || photoUrl}
                    alt="Avatar preview"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-[11px] text-muted-foreground truncate">
                    {file ? file.name : "Image URL ready"}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-[1fr_auto] gap-2">
                <input
                  type="url"
                  value={photoUrl}
                  disabled={Boolean(file)}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    setPreviewUrl("");
                  }}
                  placeholder="Avatar URL (optional)"
                  className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-xs text-foreground placeholder:text-muted-foreground disabled:opacity-50"
                />
                <label className="px-3 py-2 rounded-lg bg-secondary border border-border hover:bg-muted text-xs font-semibold text-foreground flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-primary" />
                  <span>{file ? "Change" : "ImgBB"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? uploadingImage
                  ? "Uploading Photo..."
                  : "Creating Account..."
                : "Create Account"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-primary font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
