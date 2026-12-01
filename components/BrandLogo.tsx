interface BrandLogoProps {
  variant?: "full" | "compact";
  forceDark?: boolean;
  className?: string;
}

export default function BrandLogo({
  variant = "compact",
  forceDark = false,
  className = "",
}: BrandLogoProps) {
  if (variant === "full") {
    return (
      <span className={`inline-flex items-center shrink-0 ${className}`}>
        {!forceDark && (
          <img
            src="/logo/rentara-logo.svg"
            alt="Rentara — Equipment Rental Marketplace"
            className="h-9 sm:h-10 w-auto dark:hidden select-none"
          />
        )}

        <span
          className={`${
            forceDark ? "inline-flex" : "hidden dark:inline-flex"
          } items-center gap-2.5 select-none`}
        >
          <img
            src="/logo/rentara-icon.svg"
            alt="Rentara"
            className="w-9 h-9 rounded-lg ring-1 ring-slate-700/80 shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="text-base sm:text-lg font-extrabold tracking-[0.14em] text-white">
              RENTARA
            </span>
            <span className="flex items-center gap-1.5 mt-1">
              <span className="w-4 h-[3px] rounded-full bg-[#FFB400] shrink-0" />
              <span className="text-[9px] font-semibold tracking-[0.18em] text-slate-400 uppercase whitespace-nowrap">
                Equipment Rental Marketplace
              </span>
            </span>
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 select-none shrink-0 ${className}`}>
      <img
        src="/logo/rentara-icon.svg"
        alt="Rentara"
        className={`w-7 h-7 rounded-lg shrink-0 ${
          forceDark
            ? "ring-1 ring-slate-700/80"
            : "ring-1 ring-border/50 dark:ring-slate-700/80"
        }`}
      />
      <span
        className={`font-extrabold text-sm tracking-[0.12em] ${
          forceDark ? "text-white" : "text-foreground"
        }`}
      >
        RENTARA
      </span>
    </span>
  );
}
