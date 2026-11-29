import Link from "next/link";

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-[#0F1E18] text-white mt-auto">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Left: Brand & Description */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-[10px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center font-heading font-bold text-lg">
                R
              </div>
              <span className="font-heading font-bold text-[22px] tracking-tight text-white">
                Rentara
              </span>
            </Link>

            <p className="text-sm text-[#9FB0A8] leading-relaxed max-w-md">
              The marketplace for verified industrial, cinema, agricultural and commercial gear.
              Built for reliability, speed and safety.
            </p>
          </div>

          {/* Column 2: Equipment */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-[#C8F03C]">
              Equipment
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C9D3CE]">
              <li>
                <Link
                  href="/equipment?category=Construction+Equipment"
                  className="hover:text-[#C8F03C] transition-colors"
                >
                  Construction
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Photography+Equipment"
                  className="hover:text-[#C8F03C] transition-colors"
                >
                  Photography
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Vehicles+%26+Transportation"
                  className="hover:text-[#C8F03C] transition-colors"
                >
                  Vehicles
                </Link>
              </li>
              <li>
                <Link
                  href="/equipment?category=Agriculture+Equipment"
                  className="hover:text-[#C8F03C] transition-colors"
                >
                  Agriculture
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-[#C8F03C]">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C9D3CE]">
              <li>
                <Link href="/#how-it-works" className="hover:text-[#C8F03C] transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#C8F03C] transition-colors">
                  List equipment
                </Link>
              </li>
              <li>
                <Link href="/equipment" className="hover:text-[#C8F03C] transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#C8F03C] transition-colors">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-[#C8F03C]">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C9D3CE]">
              <li>hello@rentara.app</li>
              <li>+880 1700-000000</li>
              <li>Dhaka, Bangladesh</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-7 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#7F918A]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span>© {new Date().getFullYear()} Rentara. All rights reserved.</span>
            <span className="text-white/25">·</span>
            <span>
              Engineered by{" "}
              <a
                href="https://github.com/rubaeitferdous"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#C8F03C] hover:underline"
              >
                Rubaeit Ferdous
              </a>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              X
            </a>
            <span>·</span>
            <a
              href="https://github.com/rubaeitferdous/rentara-client"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <span>·</span>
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
