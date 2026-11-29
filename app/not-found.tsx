import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <span className="text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 mb-4">
        HTTP 404 · ASSET ROUTE NOT FOUND
      </span>

      <h1 className="font-mono-num text-[100px] sm:text-[160px] font-bold leading-none tracking-tight text-foreground select-none">
        404
      </h1>

      <div className="w-40 h-1.5 rounded-full bg-primary my-5" />

      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mb-2">
        This page has left the yard.
      </h2>
      <p className="text-muted-foreground max-w-md text-sm leading-relaxed mb-8">
        The equipment listing or page you requested was moved or does not exist.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 transition-opacity"
        >
          Go Home
        </Link>
        <Link
          href="/equipment"
          className="px-6 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted transition-colors"
        >
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
