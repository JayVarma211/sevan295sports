import type { ReactNode } from "react";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { editorialCricketImage } from "@/lib/tournament-images";

type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

const LAST_UPDATED = "8 December 2026";
const CONTACT_EMAIL = "acticossportsandevents@gmail.com";
const CONTACT_PHONE = "+91 99303 44130";

function LegalLayout({
  title,
  description,
  backgroundImage,
  sections,
  intro,
}: {
  title: string;
  description: string;
  backgroundImage: string;
  sections: LegalSection[];
  intro: ReactNode;
}) {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={title}
        description={description}
        backgroundImage={backgroundImage}
        breadcrumb={[{ label: "Home", to: "/" }, { label: title }]}
      />

      <section className="bg-surface py-14 lg:py-20">
        <Container className="grid items-start gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:sticky lg:top-24 lg:block">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">On this page</p>
            <nav aria-label="On this page" className="mt-3 space-y-1.5">
              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block text-sm leading-snug text-ink-soft transition hover:text-ink"
                >
                  {index + 1}. {section.title}
                </a>
              ))}
            </nav>

            <div className="mt-7 rounded-2xl border border-line bg-white p-5">
              <p className="font-display text-sm font-bold text-ink">Questions about this page?</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                Write to our team and we will respond within one business day.
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:underline"
              >
                Email our team
              </a>
              <a href="tel:+919930344130" className="mt-1 block text-xs font-semibold text-ink hover:underline">
                {CONTACT_PHONE}
              </a>
            </div>
          </aside>

          <article className="min-w-0 rounded-2xl border border-line bg-white p-6 sm:p-9 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
              <p className="text-xs font-semibold text-ink-soft">Last updated: {LAST_UPDATED}</p>
              <p className="text-xs text-ink-soft">Acticos Sports &amp; Events</p>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-7 text-ink-soft sm:text-base">{intro}</div>

            <div className="mt-9 space-y-9">
              {sections.map((section, index) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
                    {index + 1}. {section.title}
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-ink-soft sm:text-base">
                    {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {section.bullets?.length ? (
                      <ul className="list-disc space-y-1.5 pl-5">
                        {section.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-10 rounded-xl border border-line bg-surface p-5 text-sm leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">Contact</p>
              <p className="mt-1.5">
                Acticos Sports &amp; Events, Gokuldas Khimji Bunglow, 1st Floor, Opp Lata Hotel, Jethava Nagar,
                Kandivali West, Mumbai - 400067, Maharashtra, India.
              </p>
              <p className="mt-1.5">
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-ink hover:underline">
                  {CONTACT_EMAIL}
                </a>{" "}
                ·{" "}
                <a href="tel:+919930344130" className="font-semibold text-ink hover:underline">
                  {CONTACT_PHONE}
                </a>
              </p>
            </div>
          </article>
        </Container>
      </section>
    </>
  );
}

const privacySections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    paragraphs: [
      "Acticos Sports & Events is a sports management and event experiences company based in Mumbai, India. We organise cricket tournaments, corporate and community sports events, cricket tours and related event services.",
      "This policy explains what personal information we collect through this website and our event operations, why we collect it and how we protect it.",
    ],
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    paragraphs: ["We collect information you provide directly to us, including:"],
    bullets: [
      "Account details such as your name, email address, phone number and city.",
      "Player profile information such as date of birth, role, photograph and kit preferences.",
      "Team and tournament registration details, including player lists and captain information.",
      "Messages, enquiries and files you send through our contact forms or by email.",
      "Payment and receipt information where a tournament fee or event charge applies.",
      "Photographs, videos and other media captured at our events or submitted by you.",
    ],
  },
  {
    id: "information-collected-automatically",
    title: "Information collected automatically",
    paragraphs: [
      "When you use the website, we may collect technical information such as your browser type, device type, approximate location, pages viewed, referring pages and the date and time of your visit. We use this to keep the site secure, understand how it is used and improve the experience.",
      "We may also store a login session and basic preferences in your browser so you remain signed in and the site remembers your choices.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How we use your information",
    bullets: [
      "To create and manage your account and player profile.",
      "To process team and tournament registrations, fixtures, standings and results.",
      "To communicate with you about events, schedules, venues and operational updates.",
      "To process event fees and maintain financial records where applicable.",
      "To publish event results, photographs and highlights on our website and social channels.",
      "To respond to enquiries, requests and support messages.",
      "To maintain the security of our systems and prevent misuse.",
      "To comply with legal, tax and regulatory obligations.",
    ],
  },
  {
    id: "event-media",
    title: "Event photography and media",
    paragraphs: [
      "We photograph and film our tournaments and events for results, reporting and promotion. Images may include players, teams, spectators and guests, and may be published on this website, our social channels or event partner communications.",
      "If you do not want a particular image of you to be used, contact us with the event details and a description of the image. We will review the request, although we may need to retain certain records for operational or legal reasons.",
    ],
  },
  {
    id: "sharing",
    title: "When we share information",
    paragraphs: ["We do not sell personal information. We may share it with:"],
    bullets: [
      "Service providers who help us host the website, send email, process payments or support event operations.",
      "Event partners, sponsors or venue teams where this is necessary for the event and communicated to participants.",
      "Authorities or other parties where required by law or to protect our rights, safety or property.",
      "A successor organisation in connection with a merger, acquisition or transfer of our business.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    paragraphs: [
      "We use cookies and similar browser storage to keep you signed in, remember preferences and understand basic site usage. You can clear or block cookies through your browser settings, but some parts of the site, such as account access, may then not work properly.",
    ],
  },
  {
    id: "retention-security",
    title: "Retention and security",
    paragraphs: [
      "We retain personal information for as long as your account is active and for as long as needed to run events, maintain records, resolve disputes and meet legal obligations. When information is no longer needed, we take reasonable steps to delete or anonymise it.",
      "We use reasonable technical and organisational safeguards to protect personal information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "your-rights",
    title: "Your choices and rights",
    paragraphs: [
      "You may ask us to access, correct or delete the personal information we hold about you, or to withdraw consent where we rely on it. You can also ask us to stop sending promotional messages.",
      "To make a request, email us using the contact details below. We may need to verify your identity before acting on the request, and some information may be retained where the law requires it.",
    ],
  },
  {
    id: "children",
    title: "Children's privacy",
    paragraphs: [
      "Our services are not directed at children under 18 without the involvement of a parent or guardian. Where a tournament includes age categories for younger players, registration and personal information should be provided by a parent, guardian or authorised team representative.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paragraphs: [
      "We may update this policy as our services or legal requirements change. The revised version will be posted on this page with a new last-updated date. Material changes will be communicated where appropriate.",
    ],
  },
];

const termsSections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    paragraphs: [
      "These Terms of Service govern your use of the Acticos Sports & Events website and the services offered through it. By using the website, creating an account or registering for an event, you agree to these terms.",
      "If you are registering on behalf of a team, club or company, you confirm that you are authorised to share the information you provide and to accept these terms on their behalf.",
    ],
  },
  {
    id: "our-services",
    title: "About our services",
    paragraphs: [
      "Acticos Sports & Events organises cricket tournaments, corporate and community sports events, domestic and international cricket tours, broadcasting, event management and related sports services. Event-specific formats, venues, schedules and inclusions are described on the relevant event page or registration material.",
    ],
  },
  {
    id: "website-use",
    title: "Use of the website",
    paragraphs: ["You agree to use the website lawfully and not to:"],
    bullets: [
      "Interfere with the operation, security or availability of the site.",
      "Attempt to access accounts, systems or data you are not authorised to access.",
      "Upload malicious code, scrape the site at scale or misuse registration forms.",
      "Submit false, misleading or infringing information.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts and registrations",
    paragraphs: [
      "You are responsible for keeping your account details accurate and your login credentials secure. You are responsible for activity carried out through your account.",
      "Tournament entries are subject to availability, eligibility rules and verification. The organiser may accept, decline or adjust an entry where a team or player does not meet the published requirements.",
    ],
  },
  {
    id: "fees",
    title: "Fees, payments and refunds",
    paragraphs: [
      "Where an event carries a fee, the amount, deadline and inclusions are set out in the event information or registration communication. A place is confirmed only when the required payment and documentation are received.",
      "Withdrawal, cancellation and refund terms are specific to each event and will be shared at registration. Unless stated otherwise, fees for completed or partially delivered events are non-refundable.",
    ],
  },
  {
    id: "conduct",
    title: "Player and team conduct",
    paragraphs: [
      "Participants, team officials and spectators must follow tournament rules and treat players, officials, staff and venue teams with respect. Abusive behaviour, violence, deliberate damage or serious misconduct may result in removal from an event or account restrictions.",
      "The organiser's decisions on fixtures, playing conditions, eligibility and disciplinary matters are final.",
    ],
  },
  {
    id: "media-licence",
    title: "Event media and content",
    paragraphs: [
      "By participating in or attending an event, you understand that photography and filming may take place. You grant Acticos Sports & Events a non-exclusive licence to use event photographs, video and results for reporting and promotion.",
      "If you do not want a specific image of you to be published, contact us and we will review the request.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    paragraphs: [
      "The website, its design, text, graphics, logos and event materials are owned by or licensed to Acticos Sports & Events. You may not copy, reproduce or use them for commercial purposes without written permission. Third-party names and logos remain the property of their respective owners.",
    ],
  },
  {
    id: "third-parties",
    title: "Third-party links and services",
    paragraphs: [
      "The website may link to third-party sites or use third-party services such as hosting, email or payment providers. We are not responsible for their content, availability or privacy practices.",
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    paragraphs: [
      "We aim to keep event information and the website accurate and available, but we do not guarantee that the site will be uninterrupted or error-free. Event schedules, venues and formats may change for operational, weather or safety reasons.",
      "Nothing on the website is medical, legal or financial advice. Participants are responsible for their own fitness and equipment.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, Acticos Sports & Events is not liable for indirect, incidental or consequential losses arising from your use of the website or participation in an event. Our aggregate liability for a claim relating to an event will not exceed the fee paid by you for that event.",
      "Nothing in these terms excludes liability that cannot be excluded under applicable law.",
    ],
  },
  {
    id: "indemnity",
    title: "Indemnity",
    paragraphs: [
      "You agree to indemnify Acticos Sports & Events against reasonable losses, claims or costs arising from your breach of these terms, your misuse of the website or your infringement of another person's rights.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts at Mumbai, Maharashtra.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. The revised version will be posted on this page with a new last-updated date. Continued use of the website after an update means you accept the revised terms.",
    ],
  },
];

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="How Acticos Sports & Events collects, uses, shares and protects personal information."
      backgroundImage={editorialCricketImage(5)}
      sections={privacySections}
      intro={
        <>
          <p>
            This Privacy Policy explains how Acticos Sports &amp; Events handles personal information when you use
            this website, create an account, register for a tournament or contact us.
          </p>
          <p>
            By using the website, you agree to the practices described here. If you do not agree, please do not use the
            site or submit personal information through it.
          </p>
        </>
      }
    />
  );
}

export function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      description="The terms that apply when you use the Acticos Sports & Events website, register a team or take part in an event."
      backgroundImage={editorialCricketImage(2)}
      sections={termsSections}
      intro={
        <>
          <p>
            Please read these terms carefully. They set out the rules for using our website, registering for
            tournaments and taking part in events organised by Acticos Sports &amp; Events.
          </p>
          <p>
            Event-specific information, including formats, fees and schedules, forms part of these terms for that
            event.
          </p>
        </>
      }
    />
  );
}
