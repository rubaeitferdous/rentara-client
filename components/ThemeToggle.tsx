"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-full bg-card border border-border animate-pulse" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group w-10 h-10 rounded-full border border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-200 flex items-center justify-center cursor-pointer"
      aria-label="Toggle visual theme"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[#C8F03C] group-hover:text-[#0F1E18] transition-colors" />
      ) : (
        <Moon className="w-4 h-4 text-[#1F4D3A] group-hover:text-[#0F1E18] transition-colors" />
      )}
    </button>
  );
}
