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
        text: "Your customer account has been created successfully.",
        confirmButtonColor: "#1F4D3A",
        timer: 2000,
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[minmax(440px,43%)_1fr] bg-background">
      {/* Left Deep Forest Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0F1E18] text-white p-12">
        <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
          <div className="w-8 h-8 rounded-[10px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-lg">
            R
          </div>
          <span className="font-heading font-bold text-[22px] tracking-tight text-white">
            Rentara
          </span>
        </Link>

        <div className="rounded-[32px] overflow-hidden bg-[#2F6B52] h-[360px] relative my-8">
          <img
            src="https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=1000&q=80"
            alt="Industrial fleet equipment"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1E18]/60 via-transparent to-transparent" />
        </div>

        <div className="space-y-3">
          <h2 className="font-heading text-[44px] font-bold tracking-tight leading-[1.12]">
            <span className="block text-white">Gear up in minutes,</span>
            <span className="block text-[#C8F03C]">not months.</span>
          </h2>
          <p className="text-[15px] text-[#9FB0A8]">
            Join verified renters and owners across Bangladesh.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="relative flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20">
        <div className="flex items-center justify-between lg:justify-end mb-8 lg:mb-0 lg:absolute lg:top-8 lg:right-10 lg:left-10">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
            <div className="w-8 h-8 rounded-[10px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-lg">
              R
            </div>
            <span className="font-heading font-bold text-xl text-foreground">
              Rentara
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              Back to site
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="w-full max-w-[520px] mx-auto space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground">
              Create your account
            </h1>
            <p className="text-[15px] text-muted-foreground">
              Start renting or listing in under a minute.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Full name
              </label>
              <input
                name="name"
                type="text"
                required
                placeholder="e.g. Alex Mercer"
                className="w-full h-12 px-4 rounded-[12px] border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="you@domain.com"
                className="w-full h-12 px-4 rounded-[12px] border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-foreground">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-12 px-4 rounded-[12px] border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
              />
              {password.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                      hasMinLength
                        ? "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {hasMinLength ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    6+ characters
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                      hasUppercase
                        ? "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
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
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                      hasLowercase
                        ? "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-muted text-muted-foreground"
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

            <div className="space-y-2">
              <label className="block text-[13px] font-semibold text-foreground">
                Profile image URL (optional)
              </label>

              {(previewUrl || photoUrl) && (
                <div className="flex items-center gap-3 p-2 rounded-[12px] bg-muted/60 border border-border">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-card">
                    <img
                      src={previewUrl || photoUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground truncate flex-1">
                    {file ? file.name : "Image link provided"}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5">
                <input
                  type="url"
                  value={photoUrl}
                  disabled={Boolean(file)}
                  onChange={(e) => {
                    setPhotoUrl(e.target.value);
                    setPreviewUrl("");
                  }}
                  placeholder="https://..."
                  className="w-full h-12 px-4 rounded-[12px] border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-50"
                />

                <label className="h-12 px-4 rounded-[12px] border border-border bg-secondary hover:bg-muted text-secondary-foreground text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{file ? "Change" : "Upload"}</span>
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
              className="w-full h-[54px] mt-1 rounded-full bg-primary text-primary-foreground text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? uploadingImage
                  ? "Uploading photo..."
                  : "Creating account..."
                : "Create free account"}
            </button>
          </form>

          <div className="relative flex items-center gap-4 my-1">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[13px] font-medium text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full h-[52px] rounded-full border border-border bg-card hover:bg-muted text-foreground text-[15px] font-semibold transition-colors flex items-center justify-center gap-3 cursor-pointer"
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

          <div className="text-center space-y-2 pt-1">
            <p className="text-sm font-medium text-primary">
              <span className="text-muted-foreground font-normal">
                Already have an account?{" "}
              </span>
              <Link href="/login" className="font-semibold hover:underline">
                Sign in
              </Link>
            </p>
            <p className="text-xs text-muted-foreground">
              Protected by BetterAuth and JWT
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
