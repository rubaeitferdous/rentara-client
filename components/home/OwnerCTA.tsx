import Link from "next/link";

export default function OwnerCTA() {
  return (
    <section className="py-12 md:py-16 pb-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="rounded-[28px] lg:rounded-[36px] bg-[#C8F03C] text-[#0F1E18] p-8 sm:p-12 lg:px-14 lg:py-14 space-y-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-heading text-3xl sm:text-[40px] font-bold tracking-tight text-[#0F1E18] leading-tight">
              Own equipment sitting idle?
            </h2>
            <p className="text-base text-[#0F1E18]/85 leading-relaxed">
              List it on Rentara. Verified renters, fast payouts, full analytics.
            </p>
          </div>

          <div className="pt-1">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#10161A] text-white text-[15px] font-semibold hover:opacity-90 transition-opacity"
            >
              List equipment now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
