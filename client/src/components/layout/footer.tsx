import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, Phone, X, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "Tournaments", to: "/tournaments" },
      { label: "Live Scores", to: "/live" },
      { label: "Players", to: "/players" },
      { label: "Statistics", to: "/stats" },
      { label: "Teams", to: "/teams" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Our Services", to: "/services" },
      { label: "BAPL", to: "/bapl" },
      { label: "News & Events", to: "/news" },
      { label: "Careers", to: "/about/careers" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", to: "/contact" },
      { label: "Need Help?", to: "/contact" },
      { label: "Ground Management", to: "/admin/venues" },
      { label: "Admin Login", to: "/admin/login" },
    ],
  },
];

const socials = [
  { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
  { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { label: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { label: "X", icon: X, href: "https://x.com" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#03102a] text-slate-300">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 hero-grid opacity-25" />
      </div>

      <Container className="relative py-14">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_2fr]">
          <div className="max-w-sm">
            <Link to="/" aria-label="ACTICOS Sports and Events home" className="inline-flex">
              <Logo full />
            </Link>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              Together for a Passionate Cricket Community. Premium tournament management, live scoring and cricket
              experiences built for players, organisers and fans.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-slate-400">
              <a href="mailto:hello@seven295sports.com" className="flex items-center gap-2.5 transition hover:text-white">
                <Mail className="h-4 w-4 text-aqua" />
                hello@seven295sports.com
              </a>
              <a href="tel:+919876543210" className="flex items-center gap-2.5 transition hover:text-white">
                <Phone className="h-4 w-4 text-aqua" />
                +91 98765 43210
              </a>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-aqua" />
                India · Cricket Beyond Limits
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-white/70 transition hover:-translate-y-0.5 hover:border-aqua/40 hover:bg-aqua/10 hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/85">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </Container>

      <div className="relative border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ACTICOS Sports and Events. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="transition hover:text-slate-300">
              Privacy Policy
            </Link>
            <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden />
            <Link to="/about" className="transition hover:text-slate-300">
              Terms & Conditions
            </Link>
            <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden />
            <span>Cricket Beyond Limits</span>
          </div>
        </Container>
      </div>
    </footer>
  );
}
