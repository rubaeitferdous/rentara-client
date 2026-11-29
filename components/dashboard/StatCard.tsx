import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "primary" | "amber" | "emerald";
  dark?: boolean;
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  dark = false,
}: StatCardProps) {
  const valueToneClass = dark
    ? "text-amber-400"
    : tone === "primary"
      ? "text-primary"
      : tone === "amber"
        ? "text-amber-500"
        : tone === "emerald"
          ? "text-emerald-500"
          : "text-foreground";

  return (
    <div
      className={`rounded-xl p-4 sm:p-5 flex flex-col justify-between border transition-colors ${
        dark
          ? "bg-[#090D16] text-slate-100 border-slate-800"
          : "bg-card text-card-foreground border-border"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs font-medium ${
            dark ? "text-slate-400" : "text-muted-foreground"
          }`}
        >
          {label}
        </span>
        {icon && (
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              dark
                ? "bg-slate-800 text-amber-400"
                : "bg-muted text-primary"
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2">
        <p className={`text-2xl font-extrabold font-mono-num tracking-tight ${valueToneClass}`}>
          {value}
        </p>
        {hint && (
          <p
            className={`text-[11px] mt-1 ${
              dark ? "text-slate-400" : "text-muted-foreground"
            }`}
          >
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
