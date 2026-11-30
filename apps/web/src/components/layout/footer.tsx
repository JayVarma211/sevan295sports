import { Facebook, Instagram, X, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

const footerLinks = [
  { label: "Privacy Policy", to: "/about" },
  { label: "Terms & Conditions", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "Need Help?", to: "/contact" },
  { label: "Ground Management", to: "/admin/venues" },
];

const socials = [
  { label: "YouTube", icon: Youtube, href: "https://youtube.com", className: "bg-[#ff0033] hover:bg-[#e6002e]" },
  {
    label: "Instagram",
    icon: Instagram,
    href: "https://instagram.com",
    className: "bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] hover:brightness-110",
  },
  { label: "Facebook", icon: Facebook, href: "https://facebook.com", className: "bg-[#1877f2] hover:bg-[#0f6ae0]" },
  { label: "X", icon: X, href: "https://x.com", className: "bg-black hover:bg-neutral-800" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-aqua/10 bg-[#02141F] text-slate-300">
      <div className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-aqua/10 blur-3xl" aria-hidden />
      <Container className="relative flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
          <Link to="/" aria-label="ACTICOS Sports and Events home" className="shrink-0">
            <Logo full />
          </Link>
          <span className="hidden h-12 w-px bg-white/10 sm:block" aria-hidden />
          <p className="text-sm leading-relaxed text-slate-400">Together for a Passionate Cricket Community</p>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {footerLinks.map((link) => (
              <Link key={link.label} to={link.to} className="text-sm text-slate-300 transition hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <span className="hidden h-6 w-px bg-white/10 lg:block" aria-hidden />
          <div className="flex items-center gap-2.5">
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className={`grid h-9 w-9 place-items-center rounded-lg text-white transition ${social.className}`}
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>
      </Container>

      <div className="border-t border-aqua/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ACTICOS Sports and Events. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="transition hover:text-slate-300">
              Admin Login
            </Link>
            <span className="h-1 w-1 rounded-full bg-slate-600" aria-hidden />
            <span>Cricket Beyond Limits</span>
          </div>
        </Container>
      </div>
    </footer>
  );
}
