export default function StatusBadge({ status }: { status?: string }) {
  const s = (status || "pending").toLowerCase();

  const styles: Record<string, string> = {
    approved:
      "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300",
    confirmed:
      "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300",
    paid: "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300",
    verified:
      "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300",
    owner:
      "bg-[#E3F3E8] text-[#1E6B3F] dark:bg-emerald-950/60 dark:text-emerald-300",
    completed:
      "bg-[#ECEEE8] text-[#46514C] dark:bg-muted dark:text-muted-foreground",
    customer:
      "bg-[#ECEEE8] text-[#46514C] dark:bg-muted dark:text-muted-foreground",
    pending:
      "bg-[#FBF0D5] text-[#8A5A0B] dark:bg-amber-950/60 dark:text-amber-300",
    review:
      "bg-[#FBF0D5] text-[#8A5A0B] dark:bg-amber-950/60 dark:text-amber-300",
    rejected:
      "bg-[#FBE3E0] text-[#A52A1D] dark:bg-red-950/60 dark:text-red-300",
    cancelled:
      "bg-[#FBE3E0] text-[#A52A1D] dark:bg-red-950/60 dark:text-red-300",
    failed:
      "bg-[#FBE3E0] text-[#A52A1D] dark:bg-red-950/60 dark:text-red-300",
    admin: "bg-[#C8F03C] text-[#0F1E18]",
    featured: "bg-[#C8F03C] text-[#0F1E18]",
  };

  const styleClass =
    styles[s] || "bg-[#ECEEE8] text-[#46514C] dark:bg-muted dark:text-muted-foreground";

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${styleClass}`}
    >
      {s}
    </span>
  );
}
