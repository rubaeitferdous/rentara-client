import { Star } from "lucide-react";

export default function ReviewsSection() {
  const reviews = [
    {
      name: "Tariqul Islam",
      role: "Lead Engineer · Metro Infrastructure",
      comment:
        "Renting two CAT 320 excavators saved our contractor team over 3 weeks of delay. Delivery was punctual and billing was 100% transparent.",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    },
    {
      name: "Sabrina Rahman",
      role: "DP · RedDot Cinema",
      comment:
        "The Sony FX6 cinema kit arrived calibrated and spotless. Real-time stock and Stripe escrow made production paperwork effortless.",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    },
    {
      name: "Kamrul Hasan",
      role: "Operations · North Ag",
      comment:
        "Booked heavy agricultural tractors during peak tilling season in Bogura. Weekly pricing flexibility cut our seasonal capital cost in half.",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    },
    {
      name: "Farhan Ahmed",
      role: "Production Lead · Apex Live",
      comment:
        "The Yamaha line-array PA delivered clean acoustic clarity across 1,200 attendees. Owner coordination and invoice receipts were instant.",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    },
  ];

  return (
    <section
      id="testimonials"
      className="py-12 sm:py-16 border-t border-border bg-card/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary font-mono-num">
            VERIFIED FEEDBACK
          </span>
          <h2 className="section-title mt-1">Trusted by Field Professionals</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reviews.map((r, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-3.5 h-3.5 fill-amber-500 text-amber-500"
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-border flex items-center gap-3">
                <div className="w-9 h-9 rounded-full overflow-hidden bg-secondary border border-border shrink-0">
                  <img
                    src={r.avatar}
                    alt={r.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground truncate">
                    {r.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {r.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
