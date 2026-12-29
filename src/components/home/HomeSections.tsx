import Link from "next/link";
import {
  Search,
  CalendarCheck,
  PartyPopper,
  ShieldCheck,
  Utensils,
  Wallet,
  Users,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Explore Packages",
    description: "Browse catering packages and find the perfect match for your event.",
  },
  {
    icon: CalendarCheck,
    title: "Book Your Event",
    description: "Choose your package, provide event details, and submit your booking.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy Your Event",
    description: "Our catering team handles the service while you enjoy your occasion.",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Trusted Catering",
    description: "Discover catering services from registered platform managers.",
  },
  {
    icon: Utensils,
    title: "Quality Food",
    description: "Explore different menus designed for different occasions.",
  },
  {
    icon: Wallet,
    title: "Transparent Pricing",
    description: "Know your package pricing before submitting a booking.",
  },
  {
    icon: Users,
    title: "Easy Management",
    description: "Manage bookings and track your event progress in one place.",
  },
];

const categories = [
  {
    name: "Wedding",
    description: "Make your special day memorable.",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600",
  },
  {
    name: "Corporate Events",
    description: "Professional catering for business events.",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600",
  },
  {
    name: "Birthday Parties",
    description: "Celebrate with delicious food.",
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600",
  },
];

const HomeSections = () => {
  return (
    <>
      {/* How It Works */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-teal-700">SIMPLE PROCESS</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              How CaterPro Works
            </h2>
            <p className="mt-4 text-slate-600">
              Planning catering for your event has never been easier.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-8 text-center transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                    <Icon size={30} />
                  </div>

                  <p className="mt-5 text-sm font-semibold text-teal-700">
                    STEP 0{index + 1}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-teal-700">FIND YOUR STYLE</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Catering for Every Occasion
              </h2>
            </div>

            <Link
              href="/packages"
              className="flex items-center gap-2 font-semibold text-teal-700 hover:text-teal-900"
            >
              Explore Packages <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {categories.map((category) => (
              <Link
                href="/packages"
                key={category.name}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-60 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    {category.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose CaterPro */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-teal-700">WHY CATERPRO</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              Everything You Need for a Perfect Event
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-xl border border-slate-100 p-6 transition hover:border-teal-200 hover:shadow-md"
                >
                  <Icon size={30} className="text-teal-700" />

                  <h3 className="mt-5 font-bold text-slate-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeSections;