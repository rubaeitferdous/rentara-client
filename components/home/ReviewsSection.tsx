import { Star } from "lucide-react";

export default function ReviewsSection() {
  const reviews = [
    {
      name: "Tariqul Islam",
      role: "Metro Infrastructure",
      comment:
        "Delivery was on time and the gear was exactly as listed. Easy booking and transparent rates.",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      bg: "#2F6B52",
    },
    {
      name: "Sabrina Rahman",
      role: "RedDot Cinema",
      comment:
        "The Sony FX6 kit arrived spotless. Real-time stock and Stripe escrow made paperwork effortless.",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      bg: "#3B5B73",
    },
    {
      name: "Kamrul Hasan",
      role: "North Ag Operations",
      comment:
        "Rented heavy agricultural tractors during peak season in Bogura. Saved substantial capital.",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      bg: "#8A6A2F",
    },
    {
      name: "Farhan Ahmed",
      role: "Apex Live Festivals",
      comment:
        "The Yamaha line-array system sounded crisp across 1,200 attendees. Owner communication was instant.",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      bg: "#5B4A7A",
    },
  ];

  return (
    <section id="testimonials" className="py-12 md:py-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="space-y-2">
          <p className="eyebrow-label">Client Testimonials</p>
          <h2 className="section-title">Trusted by field professionals</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((r, i) => (
            <div
              key={i}
              className="warm-card rounded-[24px] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3.5">
                <div className="flex items-center gap-1 text-[#B7791F]">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-4 h-4 fill-[#B7791F] text-[#B7791F]"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  {r.comment}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full overflow-hidden shrink-0"
                  style={{ backgroundColor: r.bg }}
                >
                  <img
                    src={r.avatar}
                    alt={r.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="truncate">
                  <p className="text-sm font-bold text-foreground truncate">
                    {r.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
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
