import { Container } from "@/components/ui/container";
import { StaggerGroup, StaggerItem } from "@/motion";

const hostVenues = [
  { name: "Shivaji Park Turf", city: "Mumbai" },
  { name: "DY Patil Sports", city: "Navi Mumbai" },
  { name: "MIG Cricket Pavilion", city: "Bandra" },
  { name: "Oval Gymkhana", city: "South Mumbai" },
  { name: "Bharat Army Cricket Club", city: "105+ Members" },
  { name: "Mumbai Maidan Collective", city: "Citywide" },
];

export function PartnersSection() {
  return (
    <section className="border-b border-line bg-bg py-14 lg:py-16">
      <Container>
        <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink-soft">
          <span aria-hidden className="inline-block h-[2px] w-4 rounded-full bg-ink" />
          Ground Circuit &amp; Cricket Community
        </p>

        <StaggerGroup className="mt-6 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-7 sm:grid-cols-3 lg:grid-cols-6">
          {hostVenues.map((venue) => (
            <StaggerItem key={venue.name}>
              <div className="group">
                <p className="font-display text-sm font-bold tracking-[-0.02em] text-ink transition-colors group-hover:text-ink-soft sm:text-base">
                  {venue.name}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">{venue.city}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </section>
  );
}
