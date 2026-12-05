import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, ChevronDown, Loader2, MapPin, Send } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonStyles } from "@/components/ui/button";
import { api } from "@/lib/api";
import { contactChannels, faqs } from "@/lib/site-data";
import { toneIcon } from "@/lib/tone";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 w-full rounded-xl border border-navy-200 bg-white px-3.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100";

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setError(null);
    setSubmitted(false);

    try {
      await api.submitContact({
        name: String(data.get("name") ?? "").trim(),
        email: String(data.get("email") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim() || undefined,
        subject: String(data.get("subject") ?? "").trim() || undefined,
        message: String(data.get("message") ?? "").trim(),
      });
      form.reset();
      setSubmitted(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Get in touch"
        title="Contact Us"
        description="Questions about a tournament, a tour or a partnership? Tell us what you need and the right person will get back to you."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Contact Us" }]}
      />

      <section className="bg-mist py-10">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {contactChannels.map((channel) => {
              const Icon = channel.icon;
              return (
                <div key={channel.title} className="home-card-light rounded-2xl p-5">
                  <span className={cn("grid h-10 w-10 place-items-center rounded-xl ring-1", toneIcon[channel.tone])}>
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{channel.title}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-navy-900">{channel.value}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 lg:py-18">
        <Container className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow="Send a message"
              title="Tell us what you are planning"
              description="Fill in the form and we will reply within one business day. For urgent match-day support, call us directly."
            />

            {submitted ? (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Message sent successfully.</p>
                  <p className="mt-0.5 text-emerald-700">
                    We&apos;ve sent a confirmation email to your inbox and our team will get back to you within one business day.
                  </p>
                </div>
              </div>
            ) : null}
            {error ? (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                {error}
              </div>
            ) : null}

            <form className="rounded-2xl border border-navy-100 bg-[#f9fbff] p-5 sm:p-7" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-navy-800">
                    Full name
                  </label>
                  <input id="name" name="name" required placeholder="Your name" className={fieldClass} />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-navy-800">
                    Email address
                  </label>
                  <input id="email" name="email" type="email" required placeholder="you@example.com" className={fieldClass} />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-navy-800">
                    Phone number
                  </label>
                  <input id="phone" name="phone" type="tel" placeholder="+91 98765 43210" className={fieldClass} />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="subject" className="mb-1.5 block text-xs font-semibold text-navy-800">
                    I am interested in
                  </label>
                  <select id="subject" name="subject" required defaultValue="" className={cn(fieldClass, "pr-9")}>
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option>Tournament registration</option>
                    <option>Corporate sports event</option>
                    <option>Community event</option>
                    <option>International or domestic tour</option>
                    <option>Partnership</option>
                    <option>Careers</option>
                    <option>Something else</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="mb-1.5 block text-xs font-semibold text-navy-800">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Tell us about your team, dates, city or requirement…"
                    className="w-full rounded-xl border border-navy-200 bg-white px-3.5 py-3 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">We never share your details with third parties.</p>
                <button type="submit" disabled={submitting} className={buttonStyles({ size: "md", className: "justify-center" })}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {submitting ? "Sending…" : "Send message"}
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl bg-navy-950 p-7 text-white">
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-flame-500/20 blur-3xl" />
                <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:34px_34px]" />
              </div>
              <div className="relative">
                <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-flame-300">
                  <MapPin className="h-3.5 w-3.5" />
                  Head office
                </p>
                <p className="mt-4 font-display text-2xl font-bold leading-tight">
                  ACTICOS Sports and Events HQ
                  <br />
                  Andheri East, Mumbai
                </p>
                <p className="mt-2 text-sm text-white/60">Maharashtra 400069 · India</p>
                <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/75">
                  <MapPin className="h-4 w-4 text-flame-400" />
                  Visits by appointment only
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-navy-100 bg-[#f9fbff] p-6">
              <h3 className="font-display text-xl font-bold text-navy-900">Quick answers</h3>
              <div className="mt-4 space-y-2">
                {faqs.map((faq) => (
                  <details key={faq.q} className="group rounded-xl bg-white px-4 py-3 ring-1 ring-navy-100">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-navy-900">
                      {faq.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.a}</p>
                  </details>
                ))}
              </div>
              <a
                href="mailto:hello@seven295sports.com"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy-600 transition hover:text-flame-600"
              >
                Still stuck? Email us
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
