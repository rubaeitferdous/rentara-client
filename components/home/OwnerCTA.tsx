import Link from "next/link";

export default function OwnerCTA() {
  return (
    <div className="bg-[#090D16] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 border border-slate-800 h-full">
      <div className="space-y-3">
        <span className="inline-block text-[10px] font-mono-num text-amber-400 font-bold tracking-wider uppercase">
          OWNER MONETIZATION
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug">
          Turn Idle Fleet Into Recurring Revenue.
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          List equipment in 3 minutes with Stripe escrow protection, automated
          payouts, fleet utilization telemetry, and verified renter screening.
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-2 text-[11px] font-mono-num text-slate-300">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-amber-400 font-bold block">0%</span>
            Listing Fees
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="text-emerald-400 font-bold block">100%</span>
            Escrow Verified
          </div>
        </div>
      </div>

      <Link
        href="/register"
        className="w-full py-3 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#0B1120] text-xs font-extrabold text-center transition-colors"
      >
        List Your Equipment →
      </Link>
    </div>
  );
}
