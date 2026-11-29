import {
  ShieldCheck,
  Award,
  Zap,
  CreditCard,
  Truck,
  BarChart3,
} from "lucide-react";

export default function WhyChooseUs() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: "Verified Ownership KYC",
      desc: "Every owner and commercial fleet unit undergoes administrative review before catalog listing.",
    },
    {
      icon: Award,
      title: "Inspected & Graded Gear",
      desc: "Transparent equipment condition grading with compliance and operator terms documented upfront.",
    },
    {
      icon: Zap,
      title: "Real-Time Stock Engine",
      desc: "Live quantity tracking prevents double bookings across concurrent multi-unit reservations.",
    },
    {
      icon: CreditCard,
      title: "Stripe Escrow Protection",
      desc: "Encrypted checkout holds rental funds safely until confirmed dispatch and invoice generation.",
    },
    {
      icon: Truck,
      title: "Direct Jobsite Dispatch",
      desc: "Coordinate gate passes, operator logistics, and exact delivery coordinates per order.",
    },
    {
      icon: BarChart3,
      title: "Owner Telemetry Analytics",
      desc: "Real-time gross revenue charts, completion rates, and instant booking fulfillment controls.",
    },
  ];

  return (
    <section id="why-us" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary font-mono-num">
            PLATFORM STANDARDS
          </span>
          <h2 className="section-title mt-1">
            Engineered for Industrial Reliability
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-card border border-border rounded-xl p-5 flex items-start gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg r-volt-soft flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
