import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-[#090D16] text-slate-200 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Telemetry Summary */}
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-extrabold tracking-tight text-base text-white"
            >
              <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm font-extrabold">
                R
              </span>
              <span>RENTARA</span>
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
              Connect directly with verified owners across construction, cinema
              production, agriculture, and live events. Backed by Stripe escrow and
              real-time stock engines.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-[11px] font-mono-num text-amber-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>STRIPE ESCROW PROTECTED · RBAC PORTALS</span>
            </div>
          </div>

          {/* Column 2: Sectors */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-bold tracking-wider uppercase font-mono-num text-blue-400">
              Equipment Sectors
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link
                  href="/equipment?category=Construction+Equipment"
                  className="hover:text-white transition-colors"
                >
                  Construction
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Photography+Equipment"
                  className="hover:text-white transition-colors"
                >
                  Media &amp; Cinema
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Vehicles+%26+Transportation"
                  className="hover:text-white transition-colors"
                >
                  Fleet &amp; Transit
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Agriculture+Equipment"
                  className="hover:text-white transition-colors"
                >
                  Agriculture
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Event+Equipment"
                  className="hover:text-white transition-colors"
                >
                  Live Events
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[11px] font-bold tracking-wider uppercase font-mono-num text-blue-400">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/equipment" className="hover:text-white transition-colors">
                  Browse Catalog
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#why-us" className="hover:text-white transition-colors">
                  Why Rentara
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  List Equipment
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Safety & Support */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[11px] font-bold tracking-wider uppercase font-mono-num text-blue-400">
              Operations &amp; Support
            </h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Verified Owner &amp; Renter KYC</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Nationwide Hub Dispatch</span>
              </div>
              <div className="flex items-center gap-2 font-mono-num">
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>+880 1700-000000</span>
              </div>
              <div className="flex items-center gap-2 font-mono-num">
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>support@rentara.io</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span>© {new Date().getFullYear()} Rentara Equipment Platform. All rights reserved.</span>
            <span className="text-slate-700">·</span>
            <span>
              Engineered by{" "}
              <a
                href="https://github.com/rubaeitferdous"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-400 hover:underline"
              >
                Rubaeit Ferdous
              </a>
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono-num text-[11px]">
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              X
            </a>
            <span className="text-slate-700">·</span>
            <a
              href="https://github.com/rubaeitferdous/rentara-client"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <span className="text-slate-700">·</span>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
