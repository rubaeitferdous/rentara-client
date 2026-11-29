export default function Loader({
  message = "Loading...",
  fullScreen = false,
}: {
  message?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-[70vh]" : "py-16"
      }`}
    >
      <div className="relative">
        <div className="w-11 h-11 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
        </div>
      </div>
      {message && (
        <p className="text-xs font-mono-num text-muted-foreground animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
}
