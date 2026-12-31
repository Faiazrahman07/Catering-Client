"use client";

import { FormEvent, useState } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  Send,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
const contactInfo = [
  {
    icon: Mail,
    title: "Email Us",
    value: "support@caterpro.com",
    description: "Send us your questions anytime.",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+880 1XXX-XXXXXX",
    description: "Our team is happy to assist you.",
  },
  {
    icon: MapPin,
    title: "Our Location",
    value: "Bangladesh",
    description: "Serving customers across Bangladesh.",
  },
  {
    icon: Clock,
    title: "Working Hours",
    value: "9:00 AM - 6:00 PM",
    description: "Saturday - Thursday",
  },
];

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    const { name, email, subject, message } = formData;

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // No contact backend endpoint exists yet.
    // Do not show a fake successful submission.

    toast.info(
      "Your message form is ready, but message delivery is not connected yet."
    );
  };

  return (
    <main className="min-h-screen bg-white text-zinc-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-zinc-950 px-6 py-24 text-center text-white md:py-32">
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-teal-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm font-medium text-teal-300">
            <MessageCircle size={16} />
            Get In Touch
          </span>

          <h1 className="mt-7 text-4xl font-bold md:text-6xl">
            We&apos;d Love to
            <span className="text-teal-400"> Hear From You.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-zinc-400">
            Have a question, planning an event, or need assistance?
            Reach out to our team. We&apos;re here to help.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg"
              >
                <div className="mb-5 inline-flex rounded-xl bg-teal-50 p-3 text-teal-600">
                  <Icon size={25} />
                </div>

                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-2 font-semibold text-teal-600">
                  {item.value}
                </p>
                <p className="mt-2 text-sm text-zinc-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Form Section */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 lg:grid-cols-5">
        {/* Left Information */}
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 p-8 text-white lg:col-span-2 md:p-10">
          <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" />

          <div className="relative">
            <span className="text-sm font-bold uppercase tracking-[3px] text-teal-400">
              Contact CaterPro
            </span>

            <h2 className="mt-5 text-3xl font-bold leading-tight">
              Let&apos;s Talk About Your Next Event.
            </h2>

            <p className="mt-6 leading-8 text-zinc-400">
              We believe every great event starts with a conversation.
              Tell us what you have in mind and explore how CaterPro can
              help make it special.
            </p>

            <div className="mt-12 space-y-7">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-teal-400">
                  <Mail size={22} />
                </div>
                <div>
                  <p className="text-sm text-zinc-400">Email</p>
                  <p className="font-medium">support@caterpro.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-teal-400">
                  <Phone size={22} />
                </div>
                <div>
                  <p className="text-sm text-zinc-400">Phone</p>
                  <p className="font-medium">+880 1XXX-XXXXXX</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3 text-teal-400">
                  <MapPin size={22} />
                </div>
                <div>
                  <p className="text-sm text-zinc-400">Location</p>
                  <p className="font-medium">Bangladesh</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-3xl border border-zinc-100 bg-white p-8 shadow-sm lg:col-span-3 md:p-10">
          <h2 className="text-2xl font-bold">Send Us a Message</h2>

          <p className="mt-3 text-sm leading-7 text-zinc-500">
            Fill out the form below and let us know how we can help.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full Name
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  maxLength={254}
                  placeholder="example@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Subject
              </label>

              <input
                type="text"
                required
                maxLength={150}
                placeholder="What is your message about?"
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Your Message
              </label>

              <textarea
                required
                rows={6}
                maxLength={3000}
                placeholder="Tell us how we can help you..."
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 outline-none transition placeholder:text-zinc-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-teal-500 px-7 py-4 font-bold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Sending..." : "Send Message"}
              <Send size={18} />
            </button>
          </form>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-zinc-50 px-6 py-16 text-center">
        <h2 className="text-2xl font-bold md:text-3xl">
          Ready to Plan Your Next Event?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-zinc-500">
          Explore our catering packages and discover the perfect menu
          for your special occasion.
        </p>

        <a
          href="/packages"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-7 py-3.5 font-semibold text-white transition hover:bg-teal-600"
        >
          Explore Packages <ArrowRight size={18} />
        </a>
      </section>
    </main>
  );
}