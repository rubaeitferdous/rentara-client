import type { Metadata } from "next";
import { Space_Grotesk, Inter, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import SiteLayout from "@/components/SiteLayout";
import { cn } from "@/lib/utils";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Rentara — Equipment Rental Marketplace",
  description:
    "Certified machinery, cinema kits, fleet vehicles and event sound, with real-time stock and Stripe-secured checkout.",
  icons: {
    icon: "/favicon.ico",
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
      className={cn(
        "antialiased",
        spaceGrotesk.variable,
        inter.variable,
        fontMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-accent selection:text-accent-foreground">
        <ThemeProvider>
          <SiteLayout>{children}</SiteLayout>
          <Toaster
            position="top-right"
            toastOptions={{
              className:
                "!bg-card !text-foreground !border !border-border !shadow-xl !shadow-black/5 !rounded-2xl !text-sm !font-medium",
              duration: 3500,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
