export default function StatusBadge({ status }: { status?: string }) {
  const s = (status || "pending").toLowerCase();

  const styles: Record<string, string> = {
    approved:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    paid:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    verified:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    confirmed:
      "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
    pending:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    review:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    owner:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    rejected:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
    cancelled:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
    failed:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
    completed:
      "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
    customer:
      "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
    admin:
      "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    featured:
      "bg-amber-400 text-slate-950 border-amber-500/30",
  };

  const styleClass =
    styles[s] ||
    "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${styleClass}`}
    >
      {s}
    </span>
  );
}
