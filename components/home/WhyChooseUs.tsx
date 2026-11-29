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
      title: "Verified ownership",
      description: "Every owner is vetted before listing.",
    },
    {
      icon: Award,
      title: "Certified condition",
      description: "Condition graded and guaranteed.",
    },
    {
      icon: Zap,
      title: "Real-time stock",
      description: "Live availability, no double bookings.",
    },
    {
      icon: CreditCard,
      title: "Stripe escrow",
      description: "Payments protected end to end.",
    },
    {
      icon: Truck,
      title: "Nationwide delivery",
      description: "Gear delivered to your job site.",
    },
    {
      icon: BarChart3,
      title: "Owner analytics",
      description: "Earnings and demand at a glance.",
    },
  ];

  return (
    <section id="why-us" className="py-16 md:py-24">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="space-y-2">
          <p className="eyebrow-label">Why Rentara</p>
          <h2 className="section-title">Engineered for reliable performance</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-[14px] bg-[#C8F03C] text-[#0F1E18] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-heading text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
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
