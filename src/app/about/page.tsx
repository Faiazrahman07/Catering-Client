"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChefHat,
  Heart,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Utensils,
} from "lucide-react";

const features = [
  {
    icon: ChefHat,
    title: "Expert Chefs",
    description:
      "Our experienced chefs prepare delicious meals with passion, creativity, and attention to detail.",
  },
  {
    icon: ShieldCheck,
    title: "Quality & Freshness",
    description:
      "We prioritize fresh ingredients, food quality, and excellent hygiene standards.",
  },
  {
    icon: Heart,
    title: "Customer First",
    description:
      "Every event matters to us. We focus on creating memorable experiences for every customer.",
  },
  {
    icon: Sparkles,
    title: "Customized Experience",
    description:
      "From intimate gatherings to grand celebrations, we provide catering solutions for every occasion.",
  },
];

const services = [
  {
    title: "Wedding Catering",
    description: "Make your special day memorable with delicious food and exceptional service.",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Corporate Events",
    description: "Professional catering solutions for meetings, conferences, and business events.",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  },
  {
    title: "Birthday Parties",
    description: "Celebrate special moments with customized menus and delightful food.",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white text-zinc-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-zinc-950 px-6 py-24 text-white md:py-32">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm font-medium text-teal-300">
            <Sparkles size={16} />
            Get to Know CaterPro
          </span>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
            We Make Every Event
            <span className="text-teal-400"> Deliciously Special.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 md:text-lg">
            Bringing people together through exceptional food, thoughtful
            service, and unforgettable catering experiences.
          </p>

          <Link
            href="/packages"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-7 py-3.5 font-semibold text-white transition hover:bg-teal-600"
          >
            Explore Our Packages <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=85"
            alt="Professional catering preparation"
            className="h-[420px] w-full rounded-3xl object-cover shadow-xl"
          />

          <div className="absolute -bottom-6 -right-3 rounded-2xl bg-teal-500 p-6 text-white shadow-xl md:-right-6">
            <ChefHat size={35} />
            <p className="mt-2 text-lg font-bold">Made With Passion</p>
          </div>
        </div>

        <div>
          <span className="text-sm font-bold uppercase tracking-[3px] text-teal-600">
            Our Story
          </span>

          <h2 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
            More Than Food, We Create Experiences.
          </h2>

          <p className="mt-6 leading-8 text-zinc-600">
            CaterPro is a catering service management platform designed to
            make organizing events easier and more convenient. We connect
            customers with catering solutions that make every celebration
            special.
          </p>

          <p className="mt-4 leading-8 text-zinc-600">
            Whether it is a wedding, birthday, corporate gathering, or
            family celebration, our goal is to simplify the catering
            experience through quality food and reliable service.
          </p>

          <div className="mt-8 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <Heart size={25} />
            </div>
            <div>
              <h3 className="font-bold">Our Promise</h3>
              <p className="text-sm text-zinc-500">
                Every event deserves something extraordinary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-zinc-50 px-6 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-zinc-100 bg-white p-9 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="mb-6 inline-flex rounded-2xl bg-teal-50 p-4 text-teal-600">
              <Target size={30} />
            </div>
            <h3 className="text-2xl font-bold">Our Mission</h3>
            <p className="mt-4 leading-8 text-zinc-600">
              To make catering management simple, accessible, and reliable
              by connecting customers with quality catering services for
              every occasion.
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-100 bg-white p-9 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="mb-6 inline-flex rounded-2xl bg-teal-50 p-4 text-teal-600">
              <Award size={30} />
            </div>
            <h3 className="text-2xl font-bold">Our Vision</h3>
            <p className="mt-4 leading-8 text-zinc-600">
              To become a trusted catering management platform where
              customers can discover, customize, and manage exceptional
              catering experiences effortlessly.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[3px] text-teal-600">
            Why CaterPro
          </span>
          <h2 className="mt-4 text-3xl font-bold md:text-5xl">
            Why Choose Us?
          </h2>
          <p className="mt-5 leading-7 text-zinc-500">
            We combine quality, creativity, and convenience to make your
            catering experience better.
          </p>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-zinc-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-teal-200 hover:shadow-xl"
              >
                <div className="mb-6 inline-flex rounded-xl bg-teal-50 p-4 text-teal-600 transition group-hover:bg-teal-500 group-hover:text-white">
                  <Icon size={27} />
                </div>

                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services */}
      <section className="bg-zinc-950 px-6 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-teal-400">
              What We Offer
            </span>
            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Catering For Every Occasion
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5"
              >
                <div className="overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-60 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-7">
                  <h3 className="text-xl font-bold">{service.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-400">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-teal-500 px-8 py-16 text-center text-white md:px-16">
          <Utensils className="mx-auto mb-5" size={40} />
          <h2 className="text-3xl font-bold md:text-4xl">
            Let&apos;s Make Your Next Event Unforgettable!
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-teal-50">
            Discover our catering packages and find the perfect option
            for your next celebration.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/packages"
              className="rounded-xl bg-white px-7 py-3.5 font-bold text-teal-600 transition hover:bg-zinc-100"
            >
              Explore Packages
            </Link>

            <Link
              href="/contact"
              className="rounded-xl border border-white px-7 py-3.5 font-bold transition hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}