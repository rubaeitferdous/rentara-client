export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Discover",
      desc: "Filter by industry, location, price and date.",
    },
    {
      step: "02",
      title: "Choose dates",
      desc: "Daily, weekly or monthly pricing, upfront.",
    },
    {
      step: "03",
      title: "Pay securely",
      desc: "Funds held in escrow until dispatch.",
    },
    {
      step: "04",
      title: "Receive & return",
      desc: "Delivered to site, returned when done.",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-[#1F4D3A] text-white mt-8">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#C8F03C]">
            Simple &amp; Transparent
          </p>
          <h2 className="font-heading text-3xl md:text-[38px] font-bold tracking-tight text-white">
            How Rentara works
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {steps.map((s) => (
            <div key={s.step} className="space-y-3">
              <p className="font-heading text-5xl md:text-[56px] font-bold text-[#C8F03C] leading-none">
                {s.step}
              </p>
              <h3 className="font-heading text-xl font-bold text-white pt-2">
                {s.title}
              </h3>
              <p className="text-sm text-[#B8C7BF] leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
