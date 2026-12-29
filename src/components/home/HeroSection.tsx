
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-[#f0fdfa]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">

      
        <div>
          <span className="mb-6 inline-block rounded-full bg-teal-100 px-4 py-4 text-sm font-semibold text-teal-800">
            ✨ Making Every Event Memorable
          </span>

          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-4xl">
            Exceptional Catering for Your{" "}
            <span className="text-teal-700">Special Moments</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-">
            From intimate gatherings to grand celebrations, discover catering
            experiences designed around your taste, budget, and special occasion.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/packages"
              className="flex items-center gap-2 rounded-lg bg-teal-700 px-6 py-3.5 font-semibold text-white transition hover:bg-teal-800"
            >
              Explore Packages
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/about"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-teal-600 hover:text-teal-700"
            >
              Learn More
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-teal-600" size={18} />
              Quality Food
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-teal-600" size={18} />
              Expert Catering
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 className="text-teal-600" size={18} />
              Easy Booking
            </span>
          </div>
        </div>

     
        <div className="relative">
          <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <img
            src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1000"
            alt="Elegant catering arrangement for a special event"
            className="relative h-[350px] w-full rounded-3xl object-cover shadow-2xl sm:h-[450px]"
          />

          <div className="absolute -bottom-5 left-4 rounded-xl bg-white p-5 shadow-xl sm:left-[-20px]">
            <p className="text-2xl font-bold text-teal-700">Your Event</p>
            <p className="mt-1 text-sm text-slate-500">
              Our passion to make it special.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;
