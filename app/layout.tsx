import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import SiteLayout from "@/components/SiteLayout";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Rentara — Industrial & Pro Equipment Rental Marketplace",
  description:
    "Connect directly with verified owners across construction, cinema production, agriculture, and live events with Stripe escrow protection.",
  icons: {
    icon: [{ url: "/logo/rentara-icon.svg", type: "image/svg+xml" }],
    shortcut: "/logo/rentara-icon.svg",
    apple: "/logo/rentara-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", inter.variable, jetbrainsMono.variable, "font-sans")}
    >
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary">
        <ThemeProvider>
          <SiteLayout>{children}</SiteLayout>
          <Toaster
            position="top-right"
            toastOptions={{
              className:
                "!bg-card !text-foreground !border !border-border !shadow-xl !rounded-xl !text-xs !font-medium",
              duration: 3500,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
