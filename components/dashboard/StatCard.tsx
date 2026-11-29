import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  dark?: boolean;
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  dark = false,
}: StatCardProps) {
  return (
    <div
      className={`rounded-[20px] p-5 flex flex-col justify-between transition-all ${
        dark
          ? "bg-[#0F1E18] text-white border border-[#1F3329]"
          : "bg-card text-card-foreground border border-border"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[11px] font-bold uppercase tracking-wider ${
            dark ? "text-[#9FB0A8]" : "text-muted-foreground"
          }`}
        >
          {label}
        </span>
        {icon && (
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              dark
                ? "bg-white/10 text-[#C8F03C]"
                : "bg-secondary text-primary"
            }`}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3">
        <p
          className={`font-heading text-3xl font-bold tracking-tight ${
            dark ? "text-[#C8F03C]" : "text-foreground"
          }`}
        >
          {value}
        </p>
        {hint && (
          <p
            className={`text-xs mt-1.5 ${
              dark ? "text-[#9FB0A8]" : "text-muted-foreground"
            }`}
          >
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
