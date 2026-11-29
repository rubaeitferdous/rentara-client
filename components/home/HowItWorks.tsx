import { Search, CalendarDays, CreditCard, RotateCcw } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      icon: Search,
      title: "Discover & Filter Fleet",
      desc: "Filter across 6 industrial sectors with real-time stock, location, and multi-horizon pricing.",
    },
    {
      step: "02",
      icon: CalendarDays,
      title: "Select Rental Horizon",
      desc: "Choose Daily, Weekly, or Monthly billing tiers with instant unit & duration calculation.",
    },
    {
      step: "03",
      icon: CreditCard,
      title: "Stripe Escrow Checkout",
      desc: "Funds are held securely in Stripe escrow until handoff verification and dispatch.",
    },
    {
      step: "04",
      icon: RotateCcw,
      title: "Deploy & Complete",
      desc: "Receive site-ready machinery, download instant tax receipts, and mark return upon completion.",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-16 border-y border-border bg-card/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary font-mono-num">
              WORKFLOW TELEMETRY
            </span>
            <h2 className="section-title mt-1">How Rentara Works</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
            Streamlined 4-stage industrial dispatch designed to eliminate booking
            conflicts and payment ambiguity.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="bg-card border border-border rounded-xl p-5 space-y-3 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg r-primary-soft flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono-num text-sm font-bold text-amber-500">
                    {s.step}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-foreground">{s.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
