
import Link from "next/link";
import {
  UtensilsCrossed,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">

        {/* Brand Section */}
        <div>
          <Link
            href="/"
            className="mb-4 flex items-center gap-2 text-2xl font-bold text-white"
          >
            <UtensilsCrossed className="text-teal-400" size={28} />
            CaterPro
          </Link>

          <p className="max-w-xs text-sm leading-7 text-slate-400">
            Making every event memorable with delicious food and professional
            catering services.
          </p>

          {/* Social Media */}
          <div className="mt-5 flex gap-4">
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="transition hover:text-teal-400"
            >
              <FaFacebookF size={20} />
            </a>

            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition hover:text-teal-400"
            >
              <FaInstagram size={20} />
            </a>

            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="transition hover:text-teal-400"
            >
              <FaLinkedinIn size={20} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Quick Links
          </h3>

          <div className="flex flex-col gap-3 text-sm">
            <Link href="/" className="transition hover:text-teal-400">
              Home
            </Link>

            <Link href="/packages" className="transition hover:text-teal-400">
              Catering Services
            </Link>

            <Link href="/about" className="transition hover:text-teal-400">
              About Us
            </Link>

            <Link href="/contact" className="transition hover:text-teal-400">
              Contact
            </Link>
          </div>
        </div>

        {/* Contact Information */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Contact Us
          </h3>

          <div className="flex flex-col gap-4 text-sm">
            <p className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-teal-400" />
              support@caterpro.com
            </p>

            <p className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-teal-400" />
              +880 1XXX-XXXXXX
            </p>

            <p className="flex items-center gap-3">
              <MapPin size={18} className="shrink-0 text-teal-400" />
              Bangladesh
            </p>
          </div>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="mb-5 font-semibold text-white">
            Stay Updated
          </h3>

          <p className="mb-4 text-sm text-slate-400">
            Subscribe to receive our latest updates and offers.
          </p>

          <form className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-teal-500"
            />

            <button
              type="button"
              className="rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800 px-6 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
