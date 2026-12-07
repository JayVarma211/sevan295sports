import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "Tournaments", to: "/tournaments" },
      { label: "BAPL", to: "/bapl" },
      { label: "Teams", to: "/teams" },
      { label: "News & Events", to: "/news" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Our Services", to: "/services" },
      { label: "Leadership", to: "/about/leadership" },
      { label: "Careers", to: "/about/careers" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", to: "/contact" },
      { label: "Bharat Army Club", to: "/about/bharat-army" },
      { label: "User Login", to: "/login" },
      { label: "Admin Login", to: "/admin/login" },
    ],
  },
];

const socials = [
  { label: "YouTube", href: "https://youtube.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
  { label: "X", href: "https://x.com" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink text-white/75">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div className="max-w-sm">
            <Link to="/" aria-label="ACTICOS Sports and Events home" className="inline-flex">
              <Logo full variant="light" />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-white/70">
              Sports &amp; Events Organised to Perfection. From competitive club leagues to corporate tournaments — we
              bring organised sport closer to you across India.
            </p>

            <div className="mt-6 space-y-2 text-sm text-white/75">
              <a href="mailto:hello@seven295sports.com" className="block transition hover:text-accent">
                hello@seven295sports.com
              </a>
              <a href="tel:+919876543210" className="block transition hover:text-accent">
                +91 98765 43210
              </a>
              <p className="text-white/60">Andheri East, Mumbai 400069</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-semibold text-white/60">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition hover:text-accent"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className="font-display text-sm font-semibold text-white">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-accent"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} ACTICOS Sports and Events. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <span aria-hidden>·</span>
            <Link to="/about" className="transition hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
