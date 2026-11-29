import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <h1 className="font-heading text-[120px] sm:text-[220px] font-bold leading-none tracking-tight text-[#0F1E18] dark:text-foreground select-none">
        404
      </h1>

      <div className="w-56 sm:w-80 h-3.5 rounded-full bg-[#C8F03C] my-6" />

      <h2 className="font-heading text-2xl sm:text-[30px] font-bold tracking-tight text-foreground mb-2">
        This page has left the yard.
      </h2>
      <p className="text-muted-foreground max-w-md text-[15px] leading-relaxed mb-8">
        The page you are looking for was moved or never existed.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-[15px] hover:opacity-90 transition-opacity"
        >
          Go home
        </Link>
        <Link
          href="/equipment"
          className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border border-border bg-card text-foreground font-semibold text-[15px] hover:bg-muted transition-colors"
        >
          Browse equipment
        </Link>
      </div>
    </div>
  );
}
